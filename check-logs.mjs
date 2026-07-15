import { NodeSSH } from 'node-ssh';
const ssh = new NodeSSH();
async function main() {
  await ssh.connect({ host: '43.229.149.145', username: 'root', password: 'lEHQ^no8:-:I' });
  const logs = await ssh.execCommand('docker-compose logs --tail 50 app', { cwd: '/root/HosxpProject' });
  console.log(logs.stdout, logs.stderr);
  ssh.dispose();
}
main();
