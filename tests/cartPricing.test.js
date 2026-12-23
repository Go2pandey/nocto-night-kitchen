import assert from 'node:assert/strict'
import test from 'node:test'
import { calculateCartLinePricing, sumCartLineTotals } from '../src/utils/cartPricing.js'

test('adds selected add-ons once to the base unit price and multiplies by quantity', () => {
  const line = calculateCartLinePricing(59, [{ price: 20 }, { price: 30 }], 2)

  assert.equal(line.addOnUnitPrice, 50)
  assert.equal(line.unitPrice, 109)
  assert.equal(line.lineTotal, 218)
})

test('sums priced cart lines without including items with unknown prices', () => {
  const firstLine = calculateCartLinePricing(89, [{ price: 20 }], 2)
  const secondLine = calculateCartLinePricing(69, [], 1)

  assert.equal(sumCartLineTotals([
    { ...firstLine, unitPrice: firstLine.unitPrice },
    { ...secondLine, unitPrice: secondLine.unitPrice },
    { unitPrice: null, lineTotal: null },
  ]), 287)
})
