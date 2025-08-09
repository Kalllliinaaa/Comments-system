var Comment = /** @class */ (function () {
    function Comment(element, id, update, patch, showFavorites) {
        this.element = element;
        this.id = id;
        this.update = update;
        this.patch = patch;
        this.showFavorites = showFavorites;
        this.init();
    }
    Comment.prototype.init = function () {
        var _this = this;
        var raw = localStorage.getItem('comments');
        var comments = [];
        try {
            comments = raw ? JSON.parse(raw).filter(Boolean) : [];
        }
        catch (e) {
            console.error('Ошибка чтения комментариев:', e);
        }
        this.data = comments.find(function (c) { return c.uuid === _this.id; });
        if (!this.data) {
            console.warn("\u041A\u043E\u043C\u043C\u0435\u043D\u0442\u0430\u0440\u0438\u0439 \u0441 id ".concat(this.id, " \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D."));
            return;
        }
        this.render();
    };
    Comment.prototype.render = function () {
        var _a = this.data, text = _a.text, likes = _a.likes, isFavorite = _a.isFavorite;
        this.element.innerHTML = "\n      <div class=\"comment-text\">".concat(text, "</div>\n      <div class=\"comment-actions\">\n        <button class=\"like\">\u2764\uFE0F ").concat(likes, "</button>\n        <button class=\"favorite\">").concat(isFavorite ? '★' : '☆', "</button>\n      </div>\n    ");
        this.bindEvents();
    };
    Comment.prototype.bindEvents = function () {
        var _this = this;
        var likeBtn = this.element.querySelector('.like');
        var favBtn = this.element.querySelector('.favorite');
        likeBtn === null || likeBtn === void 0 ? void 0 : likeBtn.addEventListener('click', function () {
            if (!_this.data)
                return;
            _this.data.likes += 1;
            _this.patch(_this.data);
            _this.update();
        });
        favBtn === null || favBtn === void 0 ? void 0 : favBtn.addEventListener('click', function () {
            if (!_this.data)
                return;
            _this.data.isFavorite = !_this.data.isFavorite;
            _this.patch(_this.data);
            _this.showFavorites();
        });
    };
    return Comment;
}());
export { Comment };
