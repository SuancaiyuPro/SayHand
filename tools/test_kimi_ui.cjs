const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const source = fs.readFileSync(path.join(__dirname,"../assets/settings.html"), "utf8").match(/<script>([\s\S]*?)<\/script>/)[1];
const context = vm.createContext({URL, window:{}, addEventListener(){}, devicePixelRatio:1, document:{createElement(){return {getContext(){return {};}};}}});
vm.runInContext(source,context);
vm.runInContext(`
  state={lang:"zh",work:"custom",hear:"api",acc:{api:{}},service:{work:"k",hear:""},services:[{id:"k",url:"https://api.moonshot.cn/v1",work:"kimi-k3.2-flash",full:{work:"Kimi"},name:"Kimi"},{id:"other",url:"https://example.com",work:"m"}]};
  globalThis.result = {
    tabs:TABS.work,
    speech:TABS.hear,
    cn:kimiPreset("zh"),
    intl:kimiPreset("en"),
    active:tabOf("work"),
    filtered:state.services.filter(isKimi).map(s=>s.id),
    fake:isKimi({url:"https://api.moonshot.cn.evil.example"}),
    insecure:isKimi({url:"http://api.moonshot.cn"}),
    other:(state.service.work="other",tabOf("work"))
  };
`,context);
const out=JSON.parse(JSON.stringify(context.result));
assert.deepEqual(out.tabs,["gpt","deepseek","kimi","custom"]);
assert.deepEqual(out.speech,["api","deepseek","custom"]);
assert.deepEqual(out.cn,{url:"https://api.moonshot.cn/v1/chat/completions",model:"kimi-k3.2-flash",name:"Kimi",key:""});
assert.equal(out.intl.url,"https://api.moonshot.ai/v1/chat/completions");
assert.equal(out.active,"kimi");
assert.deepEqual(out.filtered,["k"]);
assert.equal(out.fake,false);
assert.equal(out.insecure,false);
assert.equal(out.other,"custom");
console.log("9 Kimi UI preset assertions passed");