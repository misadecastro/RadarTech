/**
 * @jest-environment jsdom
 */

// Load the slider-component functions into the global scope
const fs = require('fs');
const path = require('path');

const sliderCode = fs.readFileSync(
  path.join(__dirname, '../../public/js/components/slider-component.js'),
  'utf-8'
);
eval(sliderCode);

describe('classifyScore', () => {
  test.each([
    [0, 'BELOW_EXPECTED', 'Abaixo do Esperado', '#EF4444'],
    [1, 'BELOW_EXPECTED', 'Abaixo do Esperado', '#EF4444'],
    [4, 'BELOW_EXPECTED', 'Abaixo do Esperado', '#EF4444'],
    [5, 'WITHIN_EXPECTED', 'Dentro do Esperado', '#EAB308'],
    [7, 'WITHIN_EXPECTED', 'Dentro do Esperado', '#EAB308'],
    [8, 'ABOVE_EXPECTED', 'Acima do Esperado', '#22C55E'],
    [10, 'ABOVE_EXPECTED', 'Acima do Esperado', '#22C55E'],
  ])('score %i → %s (%s)', (score, expectedRating, expectedLabel, expectedColor) => {
    const result = classifyScore(score);
    expect(result.rating).toBe(expectedRating);
    expect(result.label).toBe(expectedLabel);
    expect(result.color).toBe(expectedColor);
  });

  test('boundary 4→5 changes from BELOW to WITHIN', () => {
    expect(classifyScore(4).rating).toBe('BELOW_EXPECTED');
    expect(classifyScore(5).rating).toBe('WITHIN_EXPECTED');
  });

  test('boundary 7→8 changes from WITHIN to ABOVE', () => {
    expect(classifyScore(7).rating).toBe('WITHIN_EXPECTED');
    expect(classifyScore(8).rating).toBe('ABOVE_EXPECTED');
  });
});

describe('createSlider', () => {
  test('creates slider element with correct initial value', () => {
    const container = createSlider('test', 'Test Label', 6);
    const slider = container.querySelector('input[type="range"]');
    const valueDisplay = container.querySelector('#slider-test-value');

    expect(slider).toBeTruthy();
    expect(slider.value).toBe('6');
    expect(slider.min).toBe('0');
    expect(slider.max).toBe('10');
    expect(valueDisplay.textContent).toBe('6');
  });

  test('displays correct classification for initial value', () => {
    const container = createSlider('test', 'Test Label', 3);
    const badge = container.querySelector('#slider-test-badge');

    expect(badge.textContent.trim()).toBe('Abaixo do Esperado');
  });

  test('updates value and classification on slider input event', () => {
    const container = createSlider('test', 'Test Label', 3);
    const slider = container.querySelector('input[type="range"]');
    const valueDisplay = container.querySelector('#slider-test-value');
    const badge = container.querySelector('#slider-test-badge');

    // Simulate changing slider to 8
    slider.value = '8';
    slider.dispatchEvent(new Event('input'));

    expect(valueDisplay.textContent).toBe('8');
    expect(badge.textContent).toBe('Acima do Esperado');
    expect(valueDisplay.style.color).toBe('rgb(34, 197, 94)');
  });

  test('defaults to 0 when no initial value provided', () => {
    const container = createSlider('test', 'Test Label');
    const slider = container.querySelector('input[type="range"]');
    const valueDisplay = container.querySelector('#slider-test-value');

    expect(slider.value).toBe('0');
    expect(valueDisplay.textContent).toBe('0');
  });

  test('renders correct label text', () => {
    const container = createSlider('custos', 'Redução de Custos', 5);
    const label = container.querySelector('label');

    expect(label.textContent).toBe('Redução de Custos');
    expect(label.getAttribute('for')).toBe('slider-custos');
  });
});
