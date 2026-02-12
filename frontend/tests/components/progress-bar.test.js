/**
 * @jest-environment jsdom
 */

const fs = require('fs');
const path = require('path');

const progressBarCode = fs.readFileSync(
  path.join(__dirname, '../../public/js/components/progress-bar.js'),
  'utf-8'
);
eval(progressBarCode);

describe('classifyProgress', () => {
  test.each([
    [0, 'LOW', 'Baixo Progresso', '#EF4444'],
    [20, 'LOW', 'Baixo Progresso', '#EF4444'],
    [39, 'LOW', 'Baixo Progresso', '#EF4444'],
    [40, 'MEDIUM', 'Progresso Moderado', '#EAB308'],
    [55, 'MEDIUM', 'Progresso Moderado', '#EAB308'],
    [69, 'MEDIUM', 'Progresso Moderado', '#EAB308'],
    [70, 'HIGH', 'Bom Progresso', '#22C55E'],
    [85, 'HIGH', 'Bom Progresso', '#22C55E'],
    [100, 'HIGH', 'Bom Progresso', '#22C55E'],
  ])('percentage %i → %s (%s)', (percentage, expectedLevel, expectedLabel, expectedColor) => {
    const result = classifyProgress(percentage);
    expect(result.level).toBe(expectedLevel);
    expect(result.label).toBe(expectedLabel);
    expect(result.color).toBe(expectedColor);
  });

  test('boundary: 39 is LOW, 40 is MEDIUM', () => {
    expect(classifyProgress(39).level).toBe('LOW');
    expect(classifyProgress(40).level).toBe('MEDIUM');
  });

  test('boundary: 69 is MEDIUM, 70 is HIGH', () => {
    expect(classifyProgress(69).level).toBe('MEDIUM');
    expect(classifyProgress(70).level).toBe('HIGH');
  });
});

describe('createProgressBar', () => {
  test('renders 0% bar', () => {
    const bar = createProgressBar(0);
    expect(bar.querySelector('span').textContent).toBe('0%');
    const fill = bar.querySelector('.h-2\\.5.rounded-full.transition-all');
    expect(fill.style.width).toBe('0%');
  });

  test('renders 100% bar', () => {
    const bar = createProgressBar(100);
    expect(bar.querySelector('span').textContent).toBe('100%');
    const fill = bar.querySelector('.h-2\\.5.rounded-full.transition-all');
    expect(fill.style.width).toBe('100%');
  });

  test('renders percentage label correctly', () => {
    const bar = createProgressBar(65);
    expect(bar.querySelector('span').textContent).toBe('65%');
  });

  test('uses correct color for LOW progress', () => {
    const bar = createProgressBar(20);
    const fill = bar.querySelector('.h-2\\.5.rounded-full.transition-all');
    expect(fill.style.backgroundColor).toBe('rgb(239, 68, 68)');
  });

  test('uses correct color for MEDIUM progress', () => {
    const bar = createProgressBar(50);
    const fill = bar.querySelector('.h-2\\.5.rounded-full.transition-all');
    expect(fill.style.backgroundColor).toBe('rgb(234, 179, 8)');
  });

  test('uses correct color for HIGH progress', () => {
    const bar = createProgressBar(80);
    const fill = bar.querySelector('.h-2\\.5.rounded-full.transition-all');
    expect(fill.style.backgroundColor).toBe('rgb(34, 197, 94)');
  });

  test('clamps values above 100', () => {
    const bar = createProgressBar(150);
    expect(bar.querySelector('span').textContent).toBe('100%');
  });

  test('clamps values below 0', () => {
    const bar = createProgressBar(-10);
    expect(bar.querySelector('span').textContent).toBe('0%');
  });
});
