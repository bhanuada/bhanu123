import cryptoJs from 'crypto-js'

export class CommonUtils{

 private secretkey: string;

    constructor(secretkey: string = process.env.SECRET_KEY ?? '') {
     if (!secretkey) {
         throw new Error('A secret key is required. Pass one to CommonUtils or set SECRET_KEY.');
     }

     this.secretkey = secretkey;
 }
public encryptdata(data: string): string {


const encryptedata = cryptoJs.AES.encrypt(data, this.secretkey).toString();
return encryptedata;

}

public decryptdata (encryptdata: string): string {


const decryptdata = cryptoJs.AES.decrypt(encryptdata, this.secretkey).toString(cryptoJs.enc.Utf8);
return decryptdata;

}
}
