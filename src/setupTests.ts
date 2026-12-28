// src/setupTests.ts
import '@testing-library/jest-dom/vitest';

function showModalMock(this: HTMLDialogElement): void {
  this.open = true;
}

function closeDialogMock(this: HTMLDialogElement): void {
  this.open = false;
}

if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = showModalMock;
}

if (!HTMLDialogElement.prototype.close) {
  HTMLDialogElement.prototype.close = closeDialogMock;
}
