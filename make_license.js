// Seller tool. KEEP private.pem SECRET and never ship it. Ship public.pem with the app.
const c=require('crypto'),fs=require('fs');const [cmd,name,exp]=process.argv.slice(2);
if(cmd==='keygen'){const k=c.generateKeyPairSync('ed25519');fs.writeFileSync('private.pem',k.privateKey.export({type:'pkcs8',format:'pem'}),{mode:0o600});fs.writeFileSync('public.pem',k.publicKey.export({type:'spki',format:'pem'}));console.log('Created private.pem (KEEP SECRET) and public.pem (ship with the app).')}
else if(cmd==='sign'){const p=Buffer.from(JSON.stringify({name,exp}));console.log(p.toString('base64')+'.'+c.sign(null,p,fs.readFileSync('private.pem')).toString('base64'))}
else console.log('Usage: node make_license.js keygen   |   node make_license.js sign "Buyer Name" 2027-12-31');
