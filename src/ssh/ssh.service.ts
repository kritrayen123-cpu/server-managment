import { Injectable } from '@nestjs/common';
import { Client } from 'ssh2';

@Injectable()
export class SSHService {

  async executeCommand(config: {
    host: string;
    port: number;
    username: string;
    password?: string;
    privateKey?: string;
  }, command: string): Promise<string> {

    return new Promise((resolve, reject) => {
      const conn = new Client();

      let output = '';
      let errorOutput = '';

      conn.on('ready', () => {
        conn.exec(command, (err, stream) => {
          if (err) {
            conn.end();
            return reject(err);
          }

          // STDOUT
          stream.on('data', (data: Buffer) => {
            output += data.toString();
          });

          // STDERR
          stream.stderr.on('data', (data: Buffer) => {
            errorOutput += data.toString();
          });

          // End of command
          stream.on('close', () => {
            conn.end();

            if (errorOutput) {
              return resolve(errorOutput);
            }

            resolve(output.trim());
          });
        });
      });

      conn.on('error', (err) => {
        reject(err);
      });

      conn.connect({
        host: config.host,
        port: config.port,
        username: config.username,
        password: config.password,
        privateKey: config.privateKey,
        readyTimeout: 20000,
      });
    });
  }

  async testConnection(config: {
    host: string;
    port: number;
    username: string;
    password?: string;
    privateKey?: string;
  }): Promise<string> {
    return this.executeCommand(config, 'uptime');
  }

  
}