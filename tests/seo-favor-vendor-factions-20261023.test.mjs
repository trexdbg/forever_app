import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const pairs=[
 ["guides/objet-forever-264203/","en/guides/forever-item-264203/"],
 ["guides/marchands-recettes-forever/","en/guides/forever-recipe-vendors/"]
];
test("faction Favor guides give documented Alliance and Horde leads without silently enlarging local index",()=>{
 for(const [fr,en] of pairs){
  for(const [lang,p] of [["fr",fr],["en",en]]){
   const html=read(p+"index.html");
   const title=html.match(/<title>([^<]+)<\/title>/)?.[1]||"";
   const desc=html.match(/<meta name="description" content="([^"]+)"/)?.[1]||"";
   const graph=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1]||"null")["@graph"];
   const article=graph.find(x=>x["@type"]==="Article"),page=graph.find(x=>x["@type"]==="WebPage");
   assert.ok(title.length>=35&&title.length<=85,p+" title");
   assert.ok(desc.length>=90&&desc.length<=185,p+" description");
   assert.equal(article.description,desc);
   assert.equal(page.description,desc);
   assert.equal(article.dateModified,"2026-10-23");
   assert.equal(article.inLanguage,lang);
   assert.ok(html.includes('rel="canonical" href="https://foreveroth.com/'+p+'"'));
   for(const [loc,target] of [["fr",fr],["en",en]])assert.ok(html.includes('hreflang="'+loc+'" href="https://foreveroth.com/'+target+'"'));
   for(const name of ["Fritz Fizzle","Fizzlefuse","Marcy Baker","Dokimi"])assert.ok(html.includes(name),p+" missing "+name);
   assert.ok(html.includes("49.8 / 29.6"),p+" Horde zone percent waypoint");
   assert.ok(html.includes("45"),p+" favor price");
   assert.ok(html.includes("55"),p+" engineering skill");
   assert.ok(html.includes("https://www.60.tools/guides/merchants-favor"));
   assert.ok(article.citation.includes("https://foreverchanges.pro/item/264203"));
   assert.ok(html.includes(lang==="fr"?"/guides/objet-forever-264203/":"/en/guides/forever-item-264203/"));
   assert.match(html,/(?:beta|bêta)/i);
  }
 }
});
test("indexed faction sellers and current 25-vendor coverage are reflected without live-stock claims",()=>{
 for(const p of ["guides/objet-forever-264203/","en/guides/forever-item-264203/"]){
  const html=read(p+"index.html");
  assert.ok(/(?:2 documented merchants|2 marchands documentés)/i.test(html),p+" two already-indexed faction sellers");
  assert.ok(/(?:already indexed|déjà indexé)/i.test(html),p+" previously indexed Horde vendor now located");
 }
 for(const p of ["guides/marchands-recettes-forever/","en/guides/forever-recipe-vendors/"]){
  const html=read(p+"index.html");
  assert.ok(html.includes("25"),p+" corrected local catalogue count");
 }
});


test("Merchant Favor guide reflects the official December 8 writ changes in both locales",()=>{
 const source="https://us.forums.blizzard.com/en/wow/t/wow-forever-hotfixes-december-11-2026/2403040?page=2";
 for(const path of ["en/guides/merchants-favor-commerce-authority/index.html","guides/faveur-marchands-autorite-commerciale/index.html"]){
  const html=read(path);
  const section=html.match(/<section id="favor-december-hotfix">([\s\S]+?)<\/section>/)?.[1];
  assert.ok(section,path);
  assert.match(section,/one-time quests, not daily quests|ne sont plus quotidiennes/);
  assert.match(section,/175<\/td>/);
  assert.match(section,/225<\/td>/);
  assert.match(section,/300<\/td>/);
  assert.match(section,/<td>20<\/td>/);
  assert.match(section,/<td>35<\/td>/);
  for(const name of ["You're Hired!","Shipping Label","Special Deliveries","Dokimi","Marcy Baker"])assert.ok(section.includes(name));
  assert.match(section,/25 (Merchant’s Favor|points de faveur)/);
  assert.match(section,/30 (Merchant’s Favor|points de faveur)/);
  assert.ok(section.includes(source));
  const graph=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
  const article=graph.find(x=>x["@type"]==="Article");
  assert.equal(article.dateModified,"2026-12-14");
  assert.ok(article.citation.includes(source));
  if(path.startsWith("en/"))assert.doesNotMatch(html,/<td>(Enchantement|Cuisine|Alchimie|Forge|Ingénierie)<\/td>/);
 }
});
