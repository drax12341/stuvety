import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdirSync,readdirSync} from 'node:fs';
import {homedir} from 'node:os';
import path from 'node:path';

test('Java compiles, escapes JSON and builds strict Responses schemas',()=>{
 const jdk=process.env.JAVA_HOME||path.join(homedir(),'.jdks',readdirSync(path.join(homedir(),'.jdks'),{withFileTypes:true}).find(x=>x.isDirectory()&&x.name.includes('26')).name);
 const binary=name=>path.join(jdk,'bin',name+(process.platform==='win32'?'.exe':''));
 mkdirSync('target/test-classes',{recursive:true});
 execFileSync(binary('javac'),['--release','26','-encoding','UTF-8','-d','target/test-classes','src/main/java/org/example/Main.java','src/main/java/org/example/AiContract.java','tests/java/AiContractCheck.java']);
 const schemas=JSON.parse(execFileSync(binary('java'),['-ea','-cp','target/test-classes','org.example.AiContractCheck'],{encoding:'utf8'}));
 const format=JSON.parse(schemas.format);assert.equal(format.type,'json_schema');assert.equal(format.strict,true);
 function check(node){if(node.type==='object'){assert.equal(node.additionalProperties,false);assert.deepEqual(node.required,Object.keys(node.properties));Object.values(node.properties).forEach(check);}if(node.type==='array')check(node.items);}
 for(const schema of [schemas.program,schemas.grade,schemas.tutor])check(schema);
 assert.deepEqual(schemas.program.properties.learning.properties.kind.enum,['ai']);
 assert.equal(schemas.grade.properties.score.maximum,2);
 assert.equal(schemas.program.properties.learning.properties.lessons.maxItems,8);
 assert.ok(schemas.tutor.properties.followUps);
 assert.ok(schemas.tutor.properties.sourceQuotes);
});
