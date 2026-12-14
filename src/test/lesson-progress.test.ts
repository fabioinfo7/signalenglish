import { describe, expect, it } from 'vitest';
import { lessonIsPassedOrSkipped } from '@/features/lessons/lesson-types';

describe('liberação sequencial das aulas',()=>{
  it('não considera uma aula pendente como concluída',()=>expect(lessonIsPassedOrSkipped('in_progress',null)).toBe(false));
  it('não libera a próxima com nota abaixo de 70',()=>expect(lessonIsPassedOrSkipped('completed',69)).toBe(false));
  it('libera a próxima com nota 70 ou maior',()=>expect(lessonIsPassedOrSkipped('completed',70)).toBe(true));
  it('permite avançar quando a aula anterior foi pulada',()=>expect(lessonIsPassedOrSkipped('skipped',null)).toBe(true));
});
