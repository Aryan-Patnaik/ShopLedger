const test = require('node:test');
const assert = require('node:assert');

const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function calculateBoth(order) {
  return {
    invoice: invoice.computeInvoiceFigures(order),
    checkout: pricing.computeTotals(order.items, order.coupon)
  };
}

function invoiceSummary(figures) {
  return {
    subtotal: figures.subtotal,
    discount: figures.discount,
    tax: figures.tax,
    cgst: figures.cgst,
    sgst: figures.sgst,
    total: figures.total,
    rows: figures.rows.map(function (row) {
      return {
        gstPercent: row.gstPercent,
        line: row.line,
        lineTax: row.lineTax
      };
    })
  };
}

function checkoutSummary(figures) {
  return {
    subtotal: figures.subtotal,
    discount: figures.discount,
    taxable: figures.taxable,
    tax: figures.tax,
    cgst: figures.cgst,
    sgst: figures.sgst,
    total: figures.total,
    lines: figures.lines.map(function (line) {
      return {
        gstPercent: line.gstPercent,
        taxable: line.taxable,
        tax: line.tax
      };
    })
  };
}

test('CURRENT BEHAVIOUR: #1001 calculates mixed 5% and 12% GST without a coupon', function () {
  const order = {
    id: 1001,
    coupon: '',
    items: [
      { name: 'Toor Dal', sku: 'GRN-002', price: 165, qty: 2, hsn: '0713', gstRate: 5 },
      { name: 'Ghee', sku: 'DRY-001', price: 450, qty: 1, hsn: '0405', gstRate: 12 }
    ]
  };

  const figures = calculateBoth(order);

  assert.deepStrictEqual(invoiceSummary(figures.invoice), {
    subtotal: 780,
    discount: 0,
    tax: 70.5,
    cgst: 35.25,
    sgst: 35.25,
    total: 850.5,
    rows: [
      { gstPercent: 5, line: 330, lineTax: 16.5 },
      { gstPercent: 12, line: 450, lineTax: 54 }
    ]
  });
  assert.deepStrictEqual(checkoutSummary(figures.checkout), {
    subtotal: 780,
    discount: 0,
    taxable: 780,
    tax: 70.5,
    cgst: 35.25,
    sgst: 35.25,
    total: 850.5,
    lines: [
      { gstPercent: 5, taxable: 330, tax: 16.5 },
      { gstPercent: 12, taxable: 450, tax: 54 }
    ]
  });
});

test('Invoice matches checkout GST breakdown for #1002 SAVE10', function () {
  const order = {
    id: 1002,
    coupon: 'SAVE10',
    items: [
      { name: 'Rice', sku: 'GRN-001', price: 640, qty: 1, hsn: '1006', gstRate: 5 },
      { name: 'Sunflower Oil', sku: 'OIL-001', price: 190, qty: 2, hsn: '1512', gstRate: 5 }
    ]
  };

  const figures = calculateBoth(order);

  assert.deepStrictEqual(invoiceSummary(figures.invoice), {
    subtotal: 1020,
    discount: 102,
    tax: 45.9,
    cgst: 22.95,
    sgst: 22.95,
    total: 963.9,
    rows: [
      { gstPercent: 5, line: 640, lineTax: 28.8 },
      { gstPercent: 5, line: 380, lineTax: 17.1 }
    ]
  });
  assert.deepStrictEqual(checkoutSummary(figures.checkout), {
    subtotal: 1020,
    discount: 102,
    taxable: 918,
    tax: 45.9,
    cgst: 22.95,
    sgst: 22.95,
    total: 963.9,
    lines: [
      { gstPercent: 5, taxable: 576, tax: 28.8 },
      { gstPercent: 5, taxable: 342, tax: 17.1 }
    ]
  });
});

test('Invoice applies #1004 SAVE10 cap before GST on a 2240 subtotal', function () {
  const order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { name: 'Groundnut Oil', sku: 'OIL-002', price: 1120, qty: 2, hsn: '1508', gstRate: 5 }
    ]
  };

  const figures = calculateBoth(order);

  assert.deepStrictEqual(invoiceSummary(figures.invoice), {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5,
    rows: [{ gstPercent: 5, line: 2240, lineTax: 104.5 }]
  });
  assert.deepStrictEqual(checkoutSummary(figures.checkout), {
    subtotal: 2240,
    discount: 150,
    taxable: 2090,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5,
    lines: [{ gstPercent: 5, taxable: 2090, tax: 104.5 }]
  });
});

test('CURRENT BEHAVIOUR: #1008 all-18% order without a coupon matches checkout', function () {
  const order = {
    id: 1008,
    coupon: '',
    items: [
      { name: 'Packaged Tea', sku: 'BEV-001', price: 140, qty: 1, hsn: '0902', gstRate: 18 },
      { name: 'Kokum Sherbet', sku: 'BEV-003', price: 180, qty: 2, hsn: '2106', gstRate: 18 }
    ]
  };

  const figures = calculateBoth(order);

  assert.deepStrictEqual(invoiceSummary(figures.invoice), {
    subtotal: 500,
    discount: 0,
    tax: 90,
    cgst: 45,
    sgst: 45,
    total: 590,
    rows: [
      { gstPercent: 18, line: 140, lineTax: 25.2 },
      { gstPercent: 18, line: 360, lineTax: 64.8 }
    ]
  });
  assert.deepStrictEqual(checkoutSummary(figures.checkout), {
    subtotal: 500,
    discount: 0,
    taxable: 500,
    tax: 90,
    cgst: 45,
    sgst: 45,
    total: 590,
    lines: [
      { gstPercent: 18, taxable: 140, tax: 25.2 },
      { gstPercent: 18, taxable: 360, tax: 64.8 }
    ]
  });
});

test('Invoice matches checkout HSN GST and capped SAVE10 discount before tax', function () {
  const order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { name: 'Groundnut Oil', sku: 'OIL-002', price: 1120, qty: 2, hsn: '1508' }
    ]
  };
  const checkout = pricing.computeTotals(order.items, order.coupon);
  const printable = invoice.computeInvoiceFigures(order);

  assert.deepStrictEqual(checkoutSummary(checkout), {
    subtotal: 2240,
    discount: 150,
    taxable: 2090,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5,
    lines: [{ gstPercent: 5, taxable: 2090, tax: 104.5 }]
  });
  assert.deepStrictEqual({
    subtotal: printable.subtotal,
    taxable: printable.taxable,
    discount: printable.discount,
    tax: printable.tax,
    cgst: printable.cgst,
    sgst: printable.sgst,
    total: printable.total,
    lines: printable.rows.map(function (row) {
      return {
        gstPercent: row.gstPercent,
        discount: row.discount,
        taxable: row.taxable,
        tax: row.lineTax
      };
    })
  }, {
    subtotal: checkout.subtotal,
    taxable: checkout.taxable,
    discount: checkout.discount,
    tax: checkout.tax,
    cgst: checkout.cgst,
    sgst: checkout.sgst,
    total: checkout.total,
    lines: checkout.lines.map(function (line) {
      return {
        gstPercent: line.gstPercent,
        discount: line.discount,
        taxable: line.taxable,
        tax: line.tax
      };
    })
  });
});
