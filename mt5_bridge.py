"""MT5 bridge for Trading City. Needs: pip install MetaTrader5 (Windows, or MT5 under Wine).
Open MT5 and log in to a DEMO account first, then run: python mt5_bridge.py
Listens on 127.0.0.1:8500 only. Lot size is capped at 0.1."""
import json
import MetaTrader5 as mt5
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import urlparse, parse_qs

if not mt5.initialize():
    raise SystemExit("MT5 not ready. Open the terminal and log in first: %s" % (mt5.last_error(),))

class H(BaseHTTPRequestHandler):
    def _send(self, o, c=200):
        b = json.dumps(o).encode()
        self.send_response(c); self.send_header('Content-Type', 'application/json'); self.end_headers(); self.wfile.write(b)

    def do_GET(self):
        u = urlparse(self.path)
        if u.path == '/account':
            a = mt5.account_info()
            return self._send({'balance': a.balance, 'equity': a.equity, 'server': a.server, 'demo': a.trade_mode == 0} if a else {'error': 'no account'})
        if u.path == '/price':
            s = parse_qs(u.query).get('symbol', ['EURUSD'])[0]
            t = mt5.symbol_info_tick(s)
            return self._send({'bid': t.bid, 'ask': t.ask} if t else {'error': 'no tick'})
        self._send({'error': 'not found'}, 404)

    def do_POST(self):
        d = json.loads(self.rfile.read(int(self.headers.get('Content-Length', 0))) or b'{}')
        s = d.get('symbol', 'EURUSD'); lot = min(float(d.get('lot', .01)), .1)
        t = mt5.symbol_info_tick(s)
        if not t:
            return self._send({'error': 'no tick'})
        buy = d.get('side') == 'buy'
        r = mt5.order_send({'action': mt5.TRADE_ACTION_DEAL, 'symbol': s, 'volume': lot,
            'type': mt5.ORDER_TYPE_BUY if buy else mt5.ORDER_TYPE_SELL, 'price': t.ask if buy else t.bid,
            'deviation': 20, 'magic': 3301, 'comment': 'trading-city',
            'type_time': mt5.ORDER_TIME_GTC, 'type_filling': mt5.ORDER_FILLING_IOC})
        ok = r is not None and r.retcode == mt5.TRADE_RETCODE_DONE
        self._send({'ok': ok, 'error': None if ok else (r.comment if r else str(mt5.last_error()))})

HTTPServer(('127.0.0.1', 8500), H).serve_forever()
