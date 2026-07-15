import { NodeSSH } from 'node-ssh';
const ssh = new NodeSSH();
async function main() {
  await ssh.connect({ host: '43.229.149.145', username: 'root', password: 'lEHQ^no8:-:I', readyTimeout: 10000 });
  
  console.log('=== Adding dashboardAnnouncements column ===');
  const alter = await ssh.execCommand(
    'docker exec hosxpproject_db_1 mysql -uroot -p1234 medlend_v1 -e "ALTER TABLE system_settings ADD COLUMN dashboardAnnouncements LONGTEXT NULL;"'
  );
  console.log(alter.stdout || alter.stderr || '(no output = success)');

  console.log('\n=== Verifying columns ===');
  const verify = await ssh.execCommand('docker exec hosxpproject_db_1 mysql -uroot -p1234 medlend_v1 -e "DESCRIBE system_settings;"');
  console.log(verify.stdout || verify.stderr);
  
  console.log('\n=== Testing API ===');
  await new Promise(r => setTimeout(r, 1000));
  const api = await ssh.execCommand('curl -s http://localhost:3000/api/settings');
  const result = api.stdout;
  if (result.includes('error')) {
    console.log('Still failing:', result.substring(0, 300));
  } else {
    console.log('API OK!');
  }
  
  ssh.dispose();
}
main().catch(e => { console.error(e.message); process.exit(1); });
