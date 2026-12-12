// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Khemraj Bhattarai
import test from "node:test";import assert from "node:assert/strict";import{tokenizeAksharas,compareUnits}from"../../web/src/engine/akshara.js";
test("simple Devanagari",()=>assert.deepEqual(tokenizeAksharas("कमल"),["क","म","ल"]));
test("virama conjunct",()=>assert.deepEqual(tokenizeAksharas("क्त"),["क्त"]));
test("matra stays with base",()=>assert.deepEqual(tokenizeAksharas("कि"),["कि"]));
test("punctuation and spaces",()=>assert.deepEqual(tokenizeAksharas("घर। छ"),["घ","र","।"," ","छ"]));
test("pending units",()=>assert.equal(compareUnits("कम","क")[1].status,"pending"));
