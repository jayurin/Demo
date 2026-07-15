import { NodeSSH } from 'node-ssh';
const ssh = new NodeSSH();
ssh.connect({ host: '43.229.149.145', username: 'root', password: 'lEHQ^no8:-:I' }).then(async () => {
    const res = await ssh.execCommand('docker ps -a');
    console.log(res.stdout);
    const res2 = await ssh.execCommand('docker logs hosxpproject_db_1');
    console.log(res2.stdout);
    console.log(res2.stderr);
    ssh.dispose();
});
