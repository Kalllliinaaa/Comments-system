interface CommentData {
  uuid: string;
  parent?: string;
  text: string;
  likes: number;
  isFavorite: boolean;
}

type UpdateFn = () => void;
type PatchFn = (data: CommentData) => void;
type FavoriteFn = () => void;

export class Comment {
  private element: HTMLElement;
  private id: string;
  private update: UpdateFn;
  private patch: PatchFn;
  private showFavorites: FavoriteFn;
  private data: CommentData | undefined;

  constructor(element: HTMLElement, id: string, update: UpdateFn, patch: PatchFn, showFavorites: FavoriteFn) {
    this.element = element;
    this.id = id;
    this.update = update;
    this.patch = patch;
    this.showFavorites = showFavorites;

    this.init();
  }

  private init(): void {
    const raw = localStorage.getItem("comments");
    let comments: CommentData[] = [];
    try {
      comments = raw ? JSON.parse(raw).filter(Boolean) : [];
    } catch (e) {
      console.error("Ошибка чтения комментариев:", e);
    }

    this.data = comments.find((c) => c.uuid === this.id);
    if (!this.data) {
      console.warn(`Комментарий с id ${this.id} не найден.`);
      return;
    }

    this.render();
  }

  private render(): void {
    const { text, likes, isFavorite } = this.data!;
    this.element.innerHTML = `
      <div class="comment-text">${text}</div>
      <div class="comment-actions">
        <button class="like">❤️ ${likes}</button>
        <button class="favorite">${isFavorite ? "★" : "☆"}</button>
      </div>
    `;

    this.bindEvents();
  }

  private bindEvents(): void {
    const likeBtn = this.element.querySelector<HTMLButtonElement>(".like");
    const favBtn = this.element.querySelector<HTMLButtonElement>(".favorite");

    likeBtn?.addEventListener("click", () => {
      if (!this.data) return;
      this.data.likes += 1;
      this.patch(this.data);
      this.update();
    });

    favBtn?.addEventListener("click", () => {
      if (!this.data) return;
      this.data.isFavorite = !this.data.isFavorite;
      this.patch(this.data);
      this.showFavorites();
    });
  }
}
