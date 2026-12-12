// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Khemraj Bhattarai
export const layouts={"en-qwerty":{name:"English QWERTY",verified:true,map:Object.fromEntries("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(c=>["Key"+c,c.toLowerCase()]).concat([["Space"," "]]))},"ne-romanized":{name:"Nepali Romanized starter",verified:false,map:{KeyA:"अ",KeyB:"ब",KeyC:"च",KeyD:"द",KeyE:"ए",KeyG:"ग",KeyH:"ह",KeyI:"इ",KeyK:"क",KeyL:"ल",KeyM:"म",KeyN:"न",KeyO:"ओ",KeyP:"प",KeyR:"र",KeyS:"स",KeyT:"त",KeyU:"उ",KeyW:"व",KeyY:"य",Space:" "}}};
export function mapPhysicalKey(code,shift=false){const v=layouts["en-qwerty"].map[code];return v?(shift&&/^[a-z]$/.test(v)?v.toUpperCase():v):null;}
