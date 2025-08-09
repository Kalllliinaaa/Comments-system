import { ElementsType, getElements, _ } from "./utils.js";
import { UserType } from "./request.js";
import { CommentForm } from "./commentForm.js";

enum Elements {
  avatar = "avatar",
  name = "name",
  parent = "parent",
  parentName = "parentName",
  date = "date",
  comment = "comment",
  favorite = "favorite",
  rating = "rating",
  reply = "reply",
  replies = "replies",
  decrement = "decrement",
  increment = "increment",
  commentForm = "commentForm",
}

export type ParentComment = {
  uuid: string;
  comment: string;
  date: Date;
  favorite: boolean;
  rating: number;
  increment: boolean;
  decrement: boolean;
  replies?: ChildComment[];
  parent?: never;
} & UserType;

export type ChildComment = {
  uuid: string;
  comment: string;
  date: Date;
  favorite: boolean;
  rating: number;
  increment: boolean;
  decrement: boolean;
  parent: string;
  replies?: never;
} & UserType;

export type CommentType = ParentComment | ChildComment;

function getStoredComments(): CommentType[] {
  const raw = localStorage.getItem("comments");
  try {
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function getStoredFavorites(): CommentType[] {
  const raw = localStorage.getItem("favorite");
  try {
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export class Comment {
  private _comment: HTMLElement;
  private readonly _elements: ElementsType = {};
  private _commentData: CommentType | undefined;
  private _repliesData: ChildComment[] = [];

  private readonly _updateComments: () => void;
  private readonly _patchCommentData: (data: CommentType) => void;
  private readonly _showFavoriteComments: () => void;

  private _sampleComment = `
    <div class="comment_container">
      <img alt="commenter avatar" class="avatar" data-element="${Elements.avatar}"/>
      <div class="comment_inner">
        <div class="comment_info">
          <p data-element="${Elements.name}"></p>
          <div class="parent" data-element="${Elements.parent}">
            <img class="parent_icon" src="./images/arrow_reply.svg" alt="arrow answer"/>
            <p data-element="${Elements.parentName}"></p>
          </div>
          <p data-element="${Elements.date}"></p>
        </div>
        <p data-element="${Elements.comment}"></p>
        <div class="comment_panel">
          <button class="reply_btn" data-element="${Elements.reply}">
            <img src="./images/arrow_reply.svg" alt="arrow reply"/> Ответить
          </button>
          <button class="favorite_btn" data-element="${Elements.favorite}"></button>
          <div class="vote_system">
            <div class="vote_btn" data-element="${Elements.decrement}">
              <img src="./images/minus.svg" alt="icon minus" class="icon_minus"/>
            </div>
            <p data-element="${Elements.rating}"></p>
            <div class="vote_btn" data-element="${Elements.increment}">
              <img src="./images/plus.svg" alt="icon plus" class="icon_plus"/>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  constructor(
    comment: HTMLElement,
    uuid: string,
    updateComments: () => void,
    patchCommentData: (data: CommentType) => void,
    showFavoriteComments: () => void
  ) {
    this._comment = comment;
    this._updateComments = updateComments;
    this._showFavoriteComments = showFavoriteComments;
    this._patchCommentData = patchCommentData;

    const comments = getStoredComments();
    this._commentData = comments.find((item) => item.uuid === uuid);

    if (!this._commentData) {
      console.warn(`Комментарий с uuid ${uuid} не найден`);
      return;
    }

    this._repliesData = comments.filter(
      (item): item is ChildComment => "parent" in item && item.parent === this._commentData!.uuid
    );

    this.introduce();
  }

  introduce() {
    if (!this._commentData) return;
    this._comment.innerHTML = this._sampleComment;
    getElements(this._comment, this._elements);
    this.configureComment();
    this.addListeners();
    if (this._repliesData.length) {
      this._comment.insertAdjacentHTML("beforeend", `<div class="replies" data-element="${Elements.replies}"></div>`);
      this._elements[Elements.replies] = this._comment.querySelector(
        `[data-element="${Elements.replies}"]`
      ) as HTMLElement;
      this.renderReplies();
    }
  }

  renderReplies = () => {
    const replies = this._elements[Elements.replies];
    if (!replies || !this._commentData) return;

    this._repliesData.forEach((reply) => {
      const existing = replies.querySelector(`[data-uuid="${reply.uuid}"]`);
      if (!existing) {
        const el = document.createElement("div");
        el.dataset.uuid = reply.uuid;
        replies.appendChild(el);
        new Comment(el, reply.uuid, this._updateComments, this._patchCommentData, this._showFavoriteComments);
      }
    });
  };

  configureComment() {
    if (!this._commentData) return;

    const { avatar, name, comment, date, rating, parent, parentName, reply } = this._elements as Record<
      Elements,
      HTMLElement
    >;

    (avatar as HTMLImageElement).src = this._commentData.avatar;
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
      const comments = getStoredComments();
      const parentData = comments.find((item) => item.uuid === this._commentData!.parent);
      if (parentData) {
        parentName.textContent = parentData.name;
        reply?.remove();
      }
    } else {
      parent?.remove();
    }
  }

  addListeners() {
    if (!this._commentData) return;

    this._elements[Elements.reply]?.addEventListener("click", this.onReply);
    this._elements[Elements.decrement]?.addEventListener("click", this.onDecrement);
    this._elements[Elements.increment]?.addEventListener("click", this.onIncrement);
    this._elements[Elements.favorite]?.addEventListener("click", this.onFavorite);
  }

  onReply = () => {
    if (!this._elements[Elements.replies]) {
      this._comment.insertAdjacentHTML("beforeend", `<div class="replies" data-element="${Elements.replies}"></div>`);
      this._elements[Elements.replies] = this._comment.querySelector(
        `[data-element="${Elements.replies}"]`
      ) as HTMLElement;
    }

    const replies = this._elements[Elements.replies];
    if (!replies || !this._commentData) return;

    if (!this._elements[Elements.commentForm]) {
      replies.insertAdjacentHTML(
        "afterbegin",
        `<div class="comment_form" data-element="${Elements.commentForm}"></div>`
      );
      getElements(this._comment, this._elements);

      const form = this._elements[Elements.commentForm];
      new CommentForm(form as HTMLFormElement, this.updateReplies, _, this._commentData);
    }
  };

  onDecrement = () => {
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
    if (!this._commentData) return;

    // Если пользователь уже поставил минус
    if (this._commentData.decrement) {
      // Убираем минус
      this._commentData.rating++;
      this._commentData.decrement = false;

      // Если был плюс, убираем его тоже
      if (this._commentData.increment) {
        this._commentData.rating--;
        this._commentData.increment = false;
      }
    } else {
      // Ставим минус
      this._commentData.rating--;
      this._commentData.decrement = true;

      // Если был плюс, убираем его
      if (this._commentData.increment) {
        this._commentData.rating--;
        this._commentData.increment = false;
      }
    }
    this._patchCommentData(this._commentData);
    this._updateComments();
  };

  onIncrement = () => {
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
    if (!this._commentData) return;

    // Если пользователь уже поставил плюс
    if (this._commentData.increment) {
      // Убираем плюс
      this._commentData.rating--;
      this._commentData.increment = false;

      // Если был минус, убираем его тоже
      if (this._commentData.decrement) {
        this._commentData.rating++;
        this._commentData.decrement = false;
      }
    } else {
      // Ставим плюс
      this._commentData.rating++;
      this._commentData.increment = true;

      // Если был минус, убираем его
      if (this._commentData.decrement) {
        this._commentData.rating++;
        this._commentData.decrement = false;
      }
    }

    this._patchCommentData(this._commentData);
    this._updateComments();
  };

  onFavorite = () => {
    if (!this._commentData) return;
    this._commentData.favorite = !this._commentData.favorite;
    this.updateFavoriteButton();

    const favorites = getStoredFavorites().filter((c) => c.uuid !== this._commentData!.uuid);
    if (this._commentData.favorite) {
      favorites.push(this._commentData);
    }

    localStorage.setItem("favorite", JSON.stringify(favorites));
    this._patchCommentData(this._commentData);
    this._showFavoriteComments();
  };

  updateFavoriteButton() {
    if (!this._commentData) return;
    const btn = this._elements[Elements.favorite];
    btn.innerHTML = this._commentData.favorite
      ? `<img src="./images/completed_heart.svg" alt="completed heart"/> В избранном`
      : `<img src="./images/empty_heart.svg" alt="empty heart"/> В избранное`;
  }

  updateReplies = () => {
    if (!this._commentData) return;

    const comments = getStoredComments();
    this._repliesData = comments.filter(
      (item): item is ChildComment => "parent" in item && item.parent === this._commentData!.uuid
    );

    this._elements[Elements.commentForm]?.remove();
    this.renderReplies();
    this._updateComments();
  };
}
