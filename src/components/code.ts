import { highlight } from "sugar-high";
import { lang } from "sugar-high/lang";

async function copySource(source: string) {
  try {
    await navigator.clipboard.writeText(source);
    return true;
  } catch (error) {
    if (error instanceof DOMException && error.name === "NotAllowedError") {
      return false;
    }
  }

  const focused = document.activeElement;
  const textarea = document.createElement("textarea");
  textarea.value = source;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.append(textarea);
  try {
    textarea.select();
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    textarea.remove();
    if (focused instanceof HTMLElement) focused.focus({ preventScroll: true });
  }
}

class SensibleCode extends HTMLElement {
  static observedAttributes = ["data-wrap"];

  #source?: string;
  #observer?: MutationObserver;

  attributeChangedCallback(
    _name: string,
    oldValue: string | null,
    newValue: string | null,
  ) {
    if ((oldValue === "true") === (newValue === "true")) return;
    const button = this.querySelector<HTMLButtonElement>(
      ":scope > .sensible-code-toolbar .sensible-code-wrap",
    );
    button?.setAttribute("aria-pressed", String(newValue === "true"));
    const pre = this.querySelector(":scope > pre");
    if (pre) {
      pre.scrollLeft = 0;
      pre.scrollTop = 0;
    }
  }

  connectedCallback() {
    if (document.readyState === "loading") {
      document.addEventListener(
        "DOMContentLoaded",
        () => {
          if (this.isConnected) this.#enhanceOrObserve();
        },
        { once: true },
      );
      return;
    }
    this.#enhanceOrObserve();
  }

  disconnectedCallback() {
    this.#observer?.disconnect();
  }

  #enhanceOrObserve() {
    this.#enhance();
    if (this.#source !== undefined) return;
    this.#observer ??= new MutationObserver(() => this.#enhance());
    this.#observer.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  }

  #enhance() {
    if (this.#source !== undefined) return;
    const input = this.querySelector(":scope > pre > code, :scope > textarea");
    if (!input?.textContent) return;

    this.#source = input.textContent;
    this.#observer?.disconnect();
    const language =
      lang(this.getAttribute("language") ?? "plaintext") ?? "plaintext";
    const code =
      input instanceof HTMLTextAreaElement
        ? document.createElement("code")
        : input;
    if (!code.firstElementChild) {
      code.innerHTML = highlight(this.#source, { lang: language }).replaceAll(
        "\r",
        "&#13;",
      );
    }
    if (code !== input) {
      const pre = document.createElement("pre");
      pre.append(code);
      input.replaceWith(pre);
    }

    if (this.querySelector(":scope > .sensible-code-toolbar")) return;

    const toolbar = document.createElement("div");
    toolbar.className = "sensible-code-toolbar";
    const label = document.createElement("span");
    label.textContent = language.toUpperCase();
    const actions = document.createElement("div");
    actions.className = "sensible-code-actions";
    const wrapButton = document.createElement("button");
    wrapButton.type = "button";
    wrapButton.dataset.size = "sm";
    wrapButton.dataset.variant = "ghost";
    wrapButton.className = "sensible-code-wrap";
    wrapButton.textContent = this.dataset.wrapLabel ?? "Wrap lines";
    wrapButton.setAttribute(
      "aria-pressed",
      String(this.dataset.wrap === "true"),
    );
    wrapButton.addEventListener("click", () => {
      if (this.dataset.wrap === "true") {
        this.removeAttribute("data-wrap");
      } else {
        this.dataset.wrap = "true";
      }
    });
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.size = "sm";
    button.dataset.variant = "outline";
    button.className = "sensible-code-copy";
    button.setAttribute("aria-label", this.dataset.copyLabel ?? "Copy code");
    const [idle, copied, failed] = [
      this.dataset.copyLabel ?? "Copy",
      this.dataset.copiedLabel ?? "Copied",
      this.dataset.failedLabel ?? "Copy failed",
    ].map((text) => {
      const label = document.createElement("span");
      label.textContent = text;
      button.append(label);
      return label;
    });
    const status = document.createElement("div");
    status.setAttribute("role", "status");
    const show = (current: HTMLElement) => {
      for (const label of [idle, copied, failed]) {
        label.setAttribute("aria-hidden", String(label !== current));
      }
      status.textContent = current === idle ? "" : current.textContent;
    };
    show(idle);
    let reset: number;
    let pending = false;
    button.addEventListener("click", async () => {
      if (pending) return;
      pending = true;
      window.clearTimeout(reset);
      show(idle);
      show((await copySource(this.#source)) ? copied : failed);
      pending = false;
      reset = window.setTimeout(() => show(idle), 1500);
    });
    actions.append(wrapButton, button);
    toolbar.append(label, actions, status);
    this.prepend(toolbar);
  }
}

customElements.define("sensible-code", SensibleCode);
