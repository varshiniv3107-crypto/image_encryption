const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
let indexes = [];

function getKey(){
    const pwd = document.getElementById("password").value;
    if(pwd===""){alert("Enter password");return null;}
    let key=0;
    for(let c of pwd) key+=c.charCodeAt(0);
    return key%256;
}

function shuffle(arr,seed){
    for(let i=arr.length-1;i>0;i--){
        seed=(seed*9301+49297)%233280;
        const j=seed%(i+1);
        [arr[i],arr[j]]=[arr[j],arr[i]];
    }
}

function encrypt(){
    const file=document.getElementById("fileInput").files[0];
    if(!file){alert("Upload image");return;}

    const img=new Image();
    img.onload=()=>{
        canvas.width=img.width;
        canvas.height=img.height;
        ctx.drawImage(img,0,0);

        const key=getKey(); if(key===null)return;
        const imgData=ctx.getImageData(0,0,canvas.width,canvas.height);
        const data=imgData.data;

        for(let i=0;i<data.length;i+=4){
            data[i]^=key;
            data[i+1]^=key;
            data[i+2]^=key;
        }

        indexes=[...Array(data.length/4).keys()];
        shuffle(indexes,key);

        const copy=new Uint8ClampedArray(data);
        indexes.forEach((j,i)=>{
            data[i*4]=copy[j*4];
            data[i*4+1]=copy[j*4+1];
            data[i*4+2]=copy[j*4+2];
        });

        ctx.putImageData(imgData,0,0);
        localStorage.setItem("encryptedImage",canvas.toDataURL());
        localStorage.setItem("indexes",JSON.stringify(indexes));
        alert("Encryption Done");
    };
    img.src=URL.createObjectURL(file);
}

function decrypt(){
    const key=getKey(); if(key===null)return;
    const stored=localStorage.getItem("encryptedImage");
    if(!stored){alert("Encrypt image first");return;}

    const img=new Image();
    img.onload=()=>{
        canvas.width=img.width;
        canvas.height=img.height;
        ctx.drawImage(img,0,0);

        const imgData=ctx.getImageData(0,0,canvas.width,canvas.height);
        const data=imgData.data;
        const idx=JSON.parse(localStorage.getItem("indexes"));
        const copy=new Uint8ClampedArray(data);

        idx.forEach((j,i)=>{
            data[j*4]=copy[i*4];
            data[j*4+1]=copy[i*4+1];
            data[j*4+2]=copy[i*4+2];
        });

        for(let i=0;i<data.length;i+=4){
            data[i]^=key;
            data[i+1]^=key;
            data[i+2]^=key;
        }

        ctx.putImageData(imgData,0,0);
        alert("Decryption Done");
    };
    img.src=stored;
}

function download(){
    const a=document.createElement("a");
    a.download="output.png";
    a.href=canvas.toDataURL();
    a.click();
}