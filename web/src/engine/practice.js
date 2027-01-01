// SPDX-License-Identifier: LicenseRef-KRB-Source-Available
// Copyright (c) 2026 Khemraj Bhattarai
export function createCustomLesson({text,language,level=1,id}={}){
 if(language!=="en"&&language!=="ne")throw new TypeError("Unsupported practice language");
 if(!Number.isInteger(level)||level<1||level>8)throw new RangeError("Level must be between 1 and 8");
 if(typeof text!=="string")throw new TypeError("Practice text must be a string");
 const normalized=text.normalize("NFC").trim();
 const length=Array.from(normalized).length;
 if(length<1||length>1000)throw new RangeError("Custom text must contain 1 to 1000 characters");
 return {id:id||"custom-"+Date.now(),title:language==="ne"?"आफ्नै पाठ":"Custom passage",text:normalized,language,level,verified:false};
}
