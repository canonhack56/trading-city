# Trading City (Phase 2)

A 3D trading city where AI agents work in glass offices. You walk around it, and the agents run 9 strategies plus Martingale timeframe accounts on Deriv, and an optional SPY strategy on Alpaca.

**Paper mode is the default. Real orders only go out if you choose it, connect, and (for real accounts) type the confirmation phrase.** Trading can lose all your money. Paper results do not guarantee live results. Nothing here is financial advice or a promise of profit.

## 1. Requirements
- Node.js 18 or newer (check with `node -v`)
- Chrome, Edge or Firefox with internet on (the 3D library loads from a CDN)

## 2. Run it
1. Unzip the folder and open a terminal inside it.
2. Run `node server.js` (no `npm install` needed).
3. Open http://127.0.0.1:8399
4. Click **Enter city (demo)** to try it with no keys.

## 3. Get your keys (all free tiers)
**Deriv**
1. Log in at deriv.com and open your API token page.
2. Register an app to get an **App ID** (1089 works for testing).
3. Create a token with **Read** and **Trade** scopes only. Never tick Payments or Withdraw.
4. Start with a **demo account** token.

**Gemini (default AI):** create a key at aistudio.google.com. The server lists the available models and picks a current Flash model each time, so it never uses a stale name.

**OpenRouter (optional):** create a key at openrouter.ai. The server fetches the live model list and picks a free model first. Paid models stay off until you add paid-model support.

**Alpaca:** sign up at alpaca.markets, open Paper Trading, generate a key and secret.

## 4. Connect
Fill the setup screen, then press **Connect Deriv and enter**.
- **Execution = Paper:** live Deriv prices, simulated trades.
- **Execution = Deriv orders:** real orders on the connected account. Use a demo token first. A real-money token also needs the phrase `I ACCEPT REAL MONEY RISK` typed in the box, otherwise the app stays in paper mode.
- **Alpaca:** with a key and secret entered, a SPY strategy checks once a minute and trades 1 share on EMA 5/20 crosses. Paper account unless you tick LIVE. It only trades while the US market is open.
- Keys are held in page memory, cleared from the form, and sent only through your own local server to Deriv, Alpaca, Gemini or OpenRouter. Nothing is saved to disk.

## 5. Strategies
| Agent | Strategy |
|---|---|
| Nova | Digit-Flow Differs Scalper |
| Rex | Parity Reversal Engine |
| Zed | Over/Under Boundary Breaker |
| Atlas | EMA 5/20 Golden/Dead Cross |
| Ivy | RSI Extremes Divergence |
| Orion | No Touch Neutral Zone (paper only) |
| Midas | Dynamic D'Alembert Recovery |
| Vega | Multi-Index Velocity Scanner |
| Sage | AI Ensemble Swarm (votes of all strategies, vetoable by Gemini/OpenRouter) |

Every trade passes the Risk Bureau: max stake, daily loss cap, one open trade per agent, kill switch. Paper payouts are approximations.

**Martingale accounts (paper only for now):** six accounts for 1m, 5m, 15m, 1h, 4h and daily candles. At each candle close, the account settles its trade and opens a new one in the direction of the last candle. After a loss the stake doubles, up to 5 doublings, always capped by your max stake. Hour and daily accounts need the app to stay running that long, so use a server (section 7).

## 6. Controls
WASD move, Shift run, click to look, V third person, E inspect an agent, T tour (also starts after 30s idle), Esc release mouse, Kill switch button stops everything.

## 7. Run 24/7 on a small server (VPS)
1. Rent a small Ubuntu VPS and log in over SSH.
2. Install Node 18+ and copy this folder to the server.
3. Secure it: use SSH key login, turn off SSH password login, enable the firewall (`ufw allow OpenSSH`, `ufw allow 443`, `ufw enable`).
4. Start with a password and keep it private: `CITY_PASSWORD='long-random-password' node server.js` (browser login: any user name, that password).
5. Keep it alive: install pm2 (`npm i -g pm2`), then `CITY_PASSWORD='...' pm2 start server.js --name city`, `pm2 save`, `pm2 startup`.
6. Reach it safely. Easiest: leave it on 127.0.0.1 and use an SSH tunnel from your PC: `ssh -L 8399:127.0.0.1:8399 user@your-server`, then open http://127.0.0.1:8399. For public access, put Caddy or nginx in front with HTTPS and set `HOST=127.0.0.1`.
7. Stop it any time with `pm2 stop city`.
Note: keys are typed in the browser each time you open the page, so the page must stay open for trading to run.

## 8. Security checklist
- Trade-only tokens, withdrawals off. Revoke any key you think leaked.
- Never show keys in screenshots or demo videos.
- Never expose the server to the internet without HTTPS and a password.
- Keep stake and loss caps low, especially on real money.

## 9. Phase 3 additions
- **11 buildings:** Stock Exchange, Deriv Arena, Bank, Risk Bureau, Hospital, School, Meeting Hall, News Center, Research Lab, Crypto Tower, Strategy Workshop.
- **Hospital and School:** an agent that falls two max-stakes below its best P&L goes to the Hospital (red dot, stops trading for 25 seconds), then does a School lesson and returns. Strategy logic is not changed.
- **Forge (Strategy Workshop):** every 45 seconds it tests 25 random EMA pairs on recent prices and adopts one if it scored over 55% on at least 8 past signals. This is in-sample testing, so it is not proof of an edge.
- **City life:** roads with cars, birds, grass and trees, and a 4-minute day and night cycle. Losing days make the sky stormy and foggy, winning days brighter.
- **MT5 bridge (untested by the author):** on the machine running MetaTrader 5, log in to a **demo** account, run `pip install MetaTrader5`, then `python mt5_bridge.py` (the MetaTrader5 package works on Windows, or MT5 under Wine). Tick "Use MT5 bridge" in the setup screen. It trades EURUSD 0.01 lot on EMA 5/20 crosses, with lots capped at 0.1.

## 10. Phase 4 additions
- Your gold-suited avatar (tagged YOU) shows by default in third person. V switches to first person.
- Sky: sun and moon crossing the sky, drifting clouds, stars at night, and rain when the day's P&L is clearly negative.
- Street life: sidewalks with lamps, 16 suited pedestrians walking, and bird flocks flying together.

## 11. Phase 5 additions
- **Roll call button (Meeting Hall idea):** gathers every agent into a debate pose and logs the team P&L plus each trader's profit share.
- **Shared pool cap:** the combined stake of all open trades is capped at 3 times your max stake, so agents cannot stack bets on one account.
- **Shifts:** each agent rests for 4 hours a day (staggered, so at least two thirds are always on duty). On Sundays the three Stock Exchange agents are off, since the stock market is closed. Untick "Shifts" in setup to turn this off. Agents show a grey dot while off duty.
- **Phone alerts:** create a bot with Telegram's BotFather, send it a message, find your chat ID, and enter both in setup. You get alerts for the loss cap, live orders and the kill switch.
- **License key (for selling):** run `node make_license.js keygen` once. Ship `public.pem` with the app and never ship `private.pem`. For each buyer run `node make_license.js sign "Buyer Name" 2027-12-31`, send them the output, and they save it as `license.key` next to `server.js`. Without a valid key, AI, Alpaca, MT5 and alerts are disabled (the demo city and direct Deriv price feed still work). Without `public.pem` there is no gating, which is your own testing mode. Honest limit: a determined buyer can edit the code, so this stops casual sharing, not a skilled copier.

## 12. Phase 6 additions
- **Martingale live orders:** when "Deriv orders" is on and connected, each Martingale account sends a real Deriv CALL/PUT lasting one candle (1m, 5m, 15m, 1h, 4h or 1 day), and the next stake waits until that contract settles. Doubling is capped at 5 steps and by your max stake. This is the riskiest feature here: use a demo account first and keep the stake small.
- **Houses and commuting:** 14 houses stand at the east and west ends of the plaza. When an agent goes off duty (shift rest or Sunday), a walker leaves the desk and walks home, and walks back when the shift resumes. Off-duty agents ignore consult requests and roll call.

## 13. Phase 7 additions
Ten more buildings stand on the grass behind the two main rows, so the city now has 21: Courthouse, Gym, Data Center, Power Plant, Security HQ (south side) and Museum, Town Hall, Cafe, Transport Station, Park Pavilion (north side). Walk past the sidewalk to reach them.
Five wall screens show live data instead of charts:
- **Town Hall:** leaderboard of the traders by P&L.
- **Data Center:** whether prices are live, how many ticks are stored, which keys and bridges are on, and whether orders are live or paper.
- **Power Plant:** frames per second, quality setting, trading status and day P&L against the loss cap.
- **Courthouse:** the docket of agents in treatment or off duty.
- **Museum:** the best and worst single trade this session.

## 13b. Phase 8 additions
The last five buildings now have live wall screens too:
- **Security HQ:** license status, kill switch, whether orders are live or paper, and how much of the daily loss cap is used.
- **Gym:** lessons completed per agent and how many are in treatment.
- **Cafe:** how many agents are on break or off duty, and the daily rest blocks.
- **Transport Station:** agents commuting, agents at home and agents on duty.
- **Park Pavilion:** the city mood, meaning time of day and weather from the day's P&L.

## 14. Not built yet
Profit payouts for the shared pool beyond the roll-call report, and photoreal avatars (stylized people are used; GTA-level realism would need downloaded character models, for example from Ready Player Me).
