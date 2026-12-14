import { describe, expect, it } from 'vitest';

function isLessonUnlocked(index:number, progress:Array<{status:string;score:number|null}>) {
  return index===0||progress.slice(0,index).every(item=>item.status==='skipped'||(item.status==='completed'&&(item.score??0)>=70));
}
describe('liberação sequencial das aulas',()=>{
  it('libera a primeira aula',()=>expect(isLessonUnlocked(0,[])).toBe(true));
  it('não libera a próxima com nota abaixo de 70',()=>expect(isLessonUnlocked(1,[{status:'completed',score:69}])).toBe(false));
  it('libera a próxima com nota 70 ou maior',()=>expect(isLessonUnlocked(1,[{status:'completed',score:70}])).toBe(true));
  it('permite avançar quando a aula anterior foi pulada',()=>expect(isLessonUnlocked(1,[{status:'skipped',score:null}])).toBe(true));
});
