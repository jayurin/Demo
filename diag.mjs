import { NodeSSH } from 'node-ssh';
const ssh = new NodeSSH();
async function main() {
  await ssh.connect({ host: '43.229.149.145', username: 'root', password: 'lEHQ^no8:-:I', readyTimeout: 10000 });
  
  console.log('=== Testing API ===');
  const api = await ssh.execCommand('curl -s http://localhost:3000/api/settings');
  console.log(api.stdout.substring(0, 500) || api.stderr.substring(0, 500));

  console.log('\n=== DB check ===');
  const db = await ssh.execCommand('docker exec hosxpproject_db_1 mysql -uroot -p1234 medlend_v1 -e "SHOW TABLES;"');
  console.log(db.stdout || db.stderr);

  console.log('\n=== Env in container ===');
  const env = await ssh.execCommand('docker exec hosxpproject_app_1 env | grep DATABASE');
  console.log(env.stdout || env.stderr);
  
  ssh.dispose();
}
main().catch(e => { console.error(e.message); process.exit(1); });
