import { getElements, _ } from "./utils.js";
import { CommentForm } from "./commentForm.js";
var Elements;
(function (Elements) {
    Elements["avatar"] = "avatar";
    Elements["name"] = "name";
    Elements["parent"] = "parent";
    Elements["parentName"] = "parentName";
    Elements["date"] = "date";
    Elements["comment"] = "comment";
    Elements["favorite"] = "favorite";
    Elements["rating"] = "rating";
    Elements["reply"] = "reply";
    Elements["replies"] = "replies";
    Elements["decrement"] = "decrement";
    Elements["increment"] = "increment";
    Elements["commentForm"] = "commentForm";
})(Elements || (Elements = {}));
function getStoredComments() {
    var raw = localStorage.getItem("comments");
    try {
        return raw ? JSON.parse(raw) : [];
    }
    catch (_a) {
        return [];
    }
}
function getStoredFavorites() {
    var raw = localStorage.getItem("favorite");
    try {
        return raw ? JSON.parse(raw) : [];
    }
    catch (_a) {
        return [];
    }
}
var Comment = /** @class */ (function () {
    function Comment(comment, uuid, updateComments, patchCommentData, showFavoriteComments) {
        var _this = this;
        this._elements = {};
        this._repliesData = [];
        this._sampleComment = "\n    <div class=\"comment_container\">\n      <img alt=\"commenter avatar\" class=\"avatar\" data-element=\"".concat(Elements.avatar, "\"/>\n      <div class=\"comment_inner\">\n        <div class=\"comment_info\">\n          <p data-element=\"").concat(Elements.name, "\"></p>\n          <div class=\"parent\" data-element=\"").concat(Elements.parent, "\">\n            <img class=\"parent_icon\" src=\"./images/arrow_reply.svg\" alt=\"arrow answer\"/>\n            <p data-element=\"").concat(Elements.parentName, "\"></p>\n          </div>\n          <p data-element=\"").concat(Elements.date, "\"></p>\n        </div>\n        <p data-element=\"").concat(Elements.comment, "\"></p>\n        <div class=\"comment_panel\">\n          <button class=\"reply_btn\" data-element=\"").concat(Elements.reply, "\">\n            <img src=\"./images/arrow_reply.svg\" alt=\"arrow reply\"/> \u041E\u0442\u0432\u0435\u0442\u0438\u0442\u044C\n          </button>\n          <button class=\"favorite_btn\" data-element=\"").concat(Elements.favorite, "\"></button>\n          <div class=\"vote_system\">\n            <div class=\"vote_btn\" data-element=\"").concat(Elements.decrement, "\">\n              <img src=\"./images/minus.svg\" alt=\"icon minus\" class=\"icon_minus\"/>\n            </div>\n            <p data-element=\"").concat(Elements.rating, "\"></p>\n            <div class=\"vote_btn\" data-element=\"").concat(Elements.increment, "\">\n              <img src=\"./images/plus.svg\" alt=\"icon plus\" class=\"icon_plus\"/>\n            </div>\n          </div>\n        </div>\n      </div>\n    </div>\n  ");
        this.renderReplies = function () {
            var replies = _this._elements[Elements.replies];
            if (!replies || !_this._commentData)
                return;
            _this._repliesData.forEach(function (reply) {
                var existing = replies.querySelector("[data-uuid=\"".concat(reply.uuid, "\"]"));
                if (!existing) {
                    var el = document.createElement("div");
                    el.dataset.uuid = reply.uuid;
                    replies.appendChild(el);
                    new Comment(el, reply.uuid, _this._updateComments, _this._patchCommentData, _this._showFavoriteComments);
                }
            });
        };
        this.onReply = function () {
            if (!_this._elements[Elements.replies]) {
                _this._comment.insertAdjacentHTML("beforeend", "<div class=\"replies\" data-element=\"".concat(Elements.replies, "\"></div>"));
                _this._elements[Elements.replies] = _this._comment.querySelector("[data-element=\"".concat(Elements.replies, "\"]"));
            }
            var replies = _this._elements[Elements.replies];
            if (!replies || !_this._commentData)
                return;
            if (!_this._elements[Elements.commentForm]) {
                replies.insertAdjacentHTML("afterbegin", "<div class=\"comment_form\" data-element=\"".concat(Elements.commentForm, "\"></div>"));
                getElements(_this._comment, _this._elements);
                var form = _this._elements[Elements.commentForm];
                new CommentForm(form, _this.updateReplies, _, _this._commentData);
            }
        };
        this.onDecrement = function () {
            // if (!this._commentData) return;
            // if (this._commentData.decrement && !this._commentData.increment) {
            //   this._commentData.rating--;
            //   this._commentData.increment = true;
            // } else if (this._commentData.decrement) {
            //   this._commentData.rating--;
            //   this._commentData.decrement = false;
            // }
            // this._patchCommentData(this._commentData);
            // this._updateComments();
            if (!_this._commentData)
                return;
            // Если пользователь уже поставил минус
            if (_this._commentData.decrement) {
                // Убираем минус
                _this._commentData.rating++;
                _this._commentData.decrement = false;
                // Если был плюс, убираем его тоже
                if (_this._commentData.increment) {
                    _this._commentData.rating--;
                    _this._commentData.increment = false;
                }
            }
            else {
                // Ставим минус
                _this._commentData.rating--;
                _this._commentData.decrement = true;
                // Если был плюс, убираем его
                if (_this._commentData.increment) {
                    _this._commentData.rating--;
                    _this._commentData.increment = false;
                }
            }
            _this._patchCommentData(_this._commentData);
            _this._updateComments();
        };
        this.onIncrement = function () {
            // if (!this._commentData) return;
            // if (!this._commentData.decrement && this._commentData.increment) {
            //   this._commentData.rating++;
            //   this._commentData.decrement = true;
            // } else if (this._commentData.increment) {
            //   this._commentData.rating++;
            //   this._commentData.increment = false;
            // }
            // this._patchCommentData(this._commentData);
            // this._updateComments();
            if (!_this._commentData)
                return;
            // Если пользователь уже поставил плюс
            if (_this._commentData.increment) {
                // Убираем плюс
                _this._commentData.rating--;
                _this._commentData.increment = false;
                // Если был минус, убираем его тоже
                if (_this._commentData.decrement) {
                    _this._commentData.rating++;
                    _this._commentData.decrement = false;
                }
            }
            else {
                // Ставим плюс
                _this._commentData.rating++;
                _this._commentData.increment = true;
                // Если был минус, убираем его
                if (_this._commentData.decrement) {
                    _this._commentData.rating++;
                    _this._commentData.decrement = false;
                }
            }
            _this._patchCommentData(_this._commentData);
            _this._updateComments();
        };
        this.onFavorite = function () {
            if (!_this._commentData)
                return;
            _this._commentData.favorite = !_this._commentData.favorite;
            _this.updateFavoriteButton();
            var favorites = getStoredFavorites().filter(function (c) { return c.uuid !== _this._commentData.uuid; });
            if (_this._commentData.favorite) {
                favorites.push(_this._commentData);
            }
            localStorage.setItem("favorite", JSON.stringify(favorites));
            _this._patchCommentData(_this._commentData);
            _this._showFavoriteComments();
        };
        this.updateReplies = function () {
            var _a;
            if (!_this._commentData)
                return;
            var comments = getStoredComments();
            _this._repliesData = comments.filter(function (item) { return "parent" in item && item.parent === _this._commentData.uuid; });
            (_a = _this._elements[Elements.commentForm]) === null || _a === void 0 ? void 0 : _a.remove();
            _this.renderReplies();
            _this._updateComments();
        };
        this._comment = comment;
        this._updateComments = updateComments;
        this._showFavoriteComments = showFavoriteComments;
        this._patchCommentData = patchCommentData;
        var comments = getStoredComments();
        this._commentData = comments.find(function (item) { return item.uuid === uuid; });
        if (!this._commentData) {
            console.warn("\u041A\u043E\u043C\u043C\u0435\u043D\u0442\u0430\u0440\u0438\u0439 \u0441 uuid ".concat(uuid, " \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D"));
            return;
        }
        this._repliesData = comments.filter(function (item) { return "parent" in item && item.parent === _this._commentData.uuid; });
        this.introduce();
    }
    Comment.prototype.introduce = function () {
        if (!this._commentData)
            return;
        this._comment.innerHTML = this._sampleComment;
        getElements(this._comment, this._elements);
        this.configureComment();
        this.addListeners();
        if (this._repliesData.length) {
            this._comment.insertAdjacentHTML("beforeend", "<div class=\"replies\" data-element=\"".concat(Elements.replies, "\"></div>"));
            this._elements[Elements.replies] = this._comment.querySelector("[data-element=\"".concat(Elements.replies, "\"]"));
            this.renderReplies();
        }
    };
    Comment.prototype.configureComment = function () {
        var _this = this;
        if (!this._commentData)
            return;
        var _a = this._elements, avatar = _a.avatar, name = _a.name, comment = _a.comment, date = _a.date, rating = _a.rating, parent = _a.parent, parentName = _a.parentName, reply = _a.reply;
        avatar.src = this._commentData.avatar;
        name.textContent = this._commentData.name;
        comment.textContent = this._commentData.comment;
        date.textContent = new Date(this._commentData.date)
            .toLocaleString("ru-RU", {
            day: "2-digit",
            month: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
        })
            .replace(",", " ");
        this.updateFavoriteButton();
        rating.textContent = this._commentData.rating.toString();
        rating.classList.add(this._commentData.rating < 0 ? "negative_rating" : "positive_rating");
        if ("parent" in this._commentData) {
            var comments = getStoredComments();
            var parentData = comments.find(function (item) { return item.uuid === _this._commentData.parent; });
            if (parentData) {
                parentName.textContent = parentData.name;
                reply === null || reply === void 0 ? void 0 : reply.remove();
            }
        }
        else {
            parent === null || parent === void 0 ? void 0 : parent.remove();
        }
    };
    Comment.prototype.addListeners = function () {
        var _a, _b, _c, _d;
        if (!this._commentData)
            return;
        (_a = this._elements[Elements.reply]) === null || _a === void 0 ? void 0 : _a.addEventListener("click", this.onReply);
        (_b = this._elements[Elements.decrement]) === null || _b === void 0 ? void 0 : _b.addEventListener("click", this.onDecrement);
        (_c = this._elements[Elements.increment]) === null || _c === void 0 ? void 0 : _c.addEventListener("click", this.onIncrement);
        (_d = this._elements[Elements.favorite]) === null || _d === void 0 ? void 0 : _d.addEventListener("click", this.onFavorite);
    };
    Comment.prototype.updateFavoriteButton = function () {
        if (!this._commentData)
            return;
        var btn = this._elements[Elements.favorite];
        btn.innerHTML = this._commentData.favorite
            ? "<img src=\"./images/completed_heart.svg\" alt=\"completed heart\"/> \u0412 \u0438\u0437\u0431\u0440\u0430\u043D\u043D\u043E\u043C"
            : "<img src=\"./images/empty_heart.svg\" alt=\"empty heart\"/> \u0412 \u0438\u0437\u0431\u0440\u0430\u043D\u043D\u043E\u0435";
    };
    return Comment;
}());
export { Comment };
