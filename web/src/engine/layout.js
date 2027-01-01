// SPDX-License-Identifier: LicenseRef-KRB-Source-Available
// Copyright (c) 2026 Khemraj Bhattarai

const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const en = Object.fromEntries(letters.split("").map((c) => ["Key" + c, c.toLowerCase()]));
Object.assign(en, {
  Digit0:"0",Digit1:"1",Digit2:"2",Digit3:"3",Digit4:"4",Digit5:"5",Digit6:"6",Digit7:"7",Digit8:"8",Digit9:"9",
  Space:" ",Comma:",",Period:".",Slash:"/",Semicolon:";",Quote:"'",Minus:"-",Equal:"=",
  BracketLeft:"[",BracketRight:"]",Backslash:"\\",Backquote:"`"
});
const enShift = {
  Digit1:"!",Digit2:"@",Digit3:"#",Digit4:"$",Digit5:"%",Digit6:"^",Digit7:"&",Digit8:"*",Digit9:"(",Digit0:")",
  Minus:"_",Equal:"+",BracketLeft:"{",BracketRight:"}",Backslash:"|",Semicolon:":",Quote:'"',
  Comma:"<",Period:">",Slash:"?",Backquote:"~",Space:" "
};

// Nepali Unicode Romanized QWERTY reference layout.
// Base and Shift layers follow the published Language Technology Kendra chart.
// Verify with the Windows input method before treating this mapping as certified.
const ne = {
  Backquote:"ऽ",Digit1:"१",Digit2:"२",Digit3:"३",Digit4:"४",Digit5:"५",Digit6:"६",Digit7:"७",Digit8:"८",Digit9:"९",Digit0:"०",
  Minus:"-",Equal:"=",KeyQ:"ट",KeyW:"ौ",KeyE:"े",KeyR:"र",KeyT:"त",KeyY:"य",KeyU:"ु",KeyI:"ि",KeyO:"ो",KeyP:"प",
  BracketLeft:"इ",BracketRight:"ए",Backslash:"ॐ",
  KeyA:"ा",KeyS:"स",KeyD:"द",KeyF:"उ",KeyG:"ग",KeyH:"ह",KeyJ:"ज",KeyK:"क",KeyL:"ल",Semicolon:";",Quote:"'",
  KeyZ:"ष",KeyX:"ड",KeyC:"च",KeyV:"व",KeyB:"ब",KeyN:"न",KeyM:"म",Comma:"ङ",Period:"।",Slash:"्",Space:" "
};
const neShift = {
  Backquote:"ञ",Digit1:"!",Digit2:"@",Digit3:"#",Digit4:"$",Digit5:"%",Digit6:"^",Digit7:"&",Digit8:"*",Digit9:"(",Digit0:")",
  Minus:"_",Equal:"+",KeyQ:"ठ",KeyW:"औ",KeyE:"ै",KeyR:"ऋ",KeyT:"थ",KeyY:"ञ",KeyU:"ू",KeyI:"ी",KeyO:"ओ",KeyP:"फ",
  BracketLeft:"ई",BracketRight:"ऐ",Backslash:"ः",
  KeyA:"आ",KeyS:"श",KeyD:"ध",KeyF:"ऊ",KeyG:"घ",KeyH:"अ",KeyJ:"झ",KeyK:"ख",KeyL:"॥",Semicolon:":",Quote:'"',
  KeyZ:"ऋ",KeyX:"ढ",KeyC:"छ",KeyV:"ँ",KeyB:"भ",KeyN:"ण",KeyM:"ं",Comma:"<",Period:">",Slash:"?",Space:" "
};


const neTraditional = {
  Backquote:"ञ",Digit1:"१",Digit2:"२",Digit3:"३",Digit4:"४",Digit5:"५",Digit6:"६",Digit7:"७",Digit8:"८",Digit9:"९",Digit0:"०",
  Minus:"औ",Equal:"\u200c",KeyQ:"त्र",KeyW:"ध",KeyE:"भ",KeyR:"च",KeyT:"त",KeyY:"थ",KeyU:"ग",KeyI:"ष",KeyO:"य",KeyP:"उ",
  BracketLeft:"ृ",BracketRight:"े",Backslash:"ॐ",
  KeyA:"ब",KeyS:"क",KeyD:"म",KeyF:"ा",KeyG:"न",KeyH:"ज",KeyJ:"व",KeyK:"प",KeyL:"ि",Semicolon:"स",Quote:"ु",
  KeyZ:"श",KeyX:"ह",KeyC:"अ",KeyV:"ख",KeyB:"द",KeyN:"ल",KeyM:"\u200c",Comma:",",Period:"।",Slash:"र",Space:" "
};
const neTraditionalShift = {
  Backquote:"॥",Digit1:"ज्ञ",Digit2:"ई",Digit3:"घ",Digit4:"द्ध",Digit5:"छ",Digit6:"ट",Digit7:"ठ",Digit8:"ड",Digit9:"ढ",Digit0:"ण",
  Minus:"ओ",Equal:"\u200d",KeyQ:"त्त",KeyW:"ध्ध",KeyE:"ऐ",KeyR:"च्च",KeyT:"त्त",KeyY:"थ्थ",KeyU:"ऊ",KeyI:"क्ष",KeyO:"इ",KeyP:"ए",
  BracketLeft:"ृ",BracketRight:"ै",Backslash:"ः",
  KeyA:"ब्ब",KeyS:"क्क",KeyD:"म्म",KeyF:"ँ",KeyG:"न्न",KeyH:"झ",KeyJ:"ो",KeyK:"फ",KeyL:"ी",Semicolon:"स्स",Quote:"ू",
  KeyZ:"श्श",KeyX:"ह्ह",KeyC:"ऋ",KeyV:"ॐ",KeyB:"ौ",KeyN:"ल्ल",KeyM:"ः",Comma:"ङ",Period:"श्र",Slash:"?",Space:" "
};

export const layouts = {
  "en-qwerty": { id:"en-qwerty",name:"English QWERTY (US)",verified:false,map:en,shifted:enShift },
  "ne-romanized": { id:"ne-romanized",name:"Nepali Unicode Romanized QWERTY",verified:false,map:ne,shifted:neShift },
  "ne-traditional": { id:"ne-traditional",name:"Nepali Unicode Traditional QWERTY",verified:false,map:neTraditional,shifted:neTraditionalShift }
};

export function mapPhysicalKey(code,shift=false,layoutId="en-qwerty"){
  const layout=layouts[layoutId];
  if(!layout)return null;
  if(shift&&layout.shifted?.[code]!==undefined)return layout.shifted[code];
  const value=layout.map[code];
  if(value===undefined)return null;
  return shift&&/^[a-z]$/.test(value)?value.toUpperCase():value;
}

export function layoutCoverage(layoutId){
  const layout=layouts[layoutId];
  if(!layout)return{supported:0,missing:0,complete:false};
  const required=["Backquote",...Array.from({length:10},(_,i)=>"Digit"+i),...letters.split("").map(c=>"Key"+c),
    "Space","Comma","Period","Slash","Semicolon","Quote","Minus","Equal","BracketLeft","BracketRight","Backslash"];
  const supported=required.filter(key=>Object.hasOwn(layout.map,key)&&(Object.hasOwn(layout.shifted,key)||/^Key[A-Z]$/.test(key))).length;
  return{supported,missing:required.length-supported,complete:supported===required.length};
}
