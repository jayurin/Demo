import { NodeSSH } from 'node-ssh';
const ssh = new NodeSSH();
ssh.connect({ host: '43.229.149.145', username: 'root', password: 'lEHQ^no8:-:I' }).then(async () => {
    const res = await ssh.execCommand('cat /etc/nginx/nginx.conf');
    console.log(res.stdout);
    const res2 = await ssh.execCommand('cat /etc/nginx/conf.d/*.conf');
    console.log(res2.stdout);
    ssh.dispose();
});
