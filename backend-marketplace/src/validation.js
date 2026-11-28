function badRequest(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

function positiveInt(value, label) {
  if (!['number', 'string'].includes(typeof value) || !/^[1-9]\d*$/.test(String(value))
      || Number(value) > 2147483647) {
    throw badRequest(label + ' debe ser un entero positivo.');
  }
  return Number(value);
}

module.exports = { badRequest, positiveInt };
