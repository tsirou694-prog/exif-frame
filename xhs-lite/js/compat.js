/* Small ES2017 compatibility layer required by the bundled offline parsers. */
(function () {
  if (!Object.fromEntries) {
    Object.fromEntries = function (entries) {
      var result = {};
      for (var i = 0; i < entries.length; i += 1) result[entries[i][0]] = entries[i][1];
      return result;
    };
  }
  if (!Array.prototype.flatMap) {
    Array.prototype.flatMap = function (mapper, thisArg) {
      var result = [];
      for (var i = 0; i < this.length; i += 1) {
        var value = mapper.call(thisArg, this[i], i, this);
        if (Array.isArray(value)) result.push.apply(result, value);
        else result.push(value);
      }
      return result;
    };
  }
  if (!Promise.allSettled) {
    Promise.allSettled = function (items) {
      return Promise.all(Array.prototype.map.call(items, function (item) {
        return Promise.resolve(item).then(function (value) {
          return { status: 'fulfilled', value: value };
        }, function (reason) {
          return { status: 'rejected', reason: reason };
        });
      }));
    };
  }
}());
