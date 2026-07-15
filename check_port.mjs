import { NodeSSH } from 'node-ssh';
const ssh = new NodeSSH();
ssh.connect({ host: '43.229.149.145', username: 'root', password: 'lEHQ^no8:-:I' }).then(async () => {
    const res = await ssh.execCommand('netstat -tulpn | grep :80');
    console.log(res.stdout);
    ssh.dispose();
});
