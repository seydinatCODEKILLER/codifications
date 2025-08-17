import { FloatingActionButton } from "../../../components/button/FloatingButton.js";
import { Modal } from "../../../components/modal/Modal.js";
import { ModernTable } from "../../../components/table/Table.js";
import { AbstractView } from "../../AbstractView.js";
import { EtageEditModal } from "./EtageEditModal.js";
import { EtageFormModal } from "./EtageFormModal.js";

export class EtageView extends AbstractView {
  constructor(app, { params, route } = {}) {
    super(app, { params, route });
    this.controller = app.getController("etage");
    this.localEtages = [];
    this.formModal = new EtageFormModal(app);
  }

  async setup() {
    try {
      this.localEtages = await this.controller.loadEtages();
      this.renderHeader();
      this.renderTableView();
      this.initFloatingButton();
    } catch (error) {
      console.error(error);
      this.showError("Erreur de chargement des étages");
    }
  }

  renderHeader() {
    const header = document.createElement("div");
    header.className = "flex justify-between items-center py-6 px-3";
    header.innerHTML = `
      <div>
        <h2 class="text-xl font-bold">Gestion des étages</h2>
        <p class="text-sm text-gray-600">
          ${this.localEtages.length} étages
        </p>
      </div>
    `;
    this.container.appendChild(header);
  }

  renderTableView() {
    const container =
      this.container.querySelector("#content-container") ||
      document.createElement("div");
    container.id = "content-container";
    container.innerHTML = "";

    const table = new ModernTable({
      columns: [
        { header: "Code", key: "code_etage", sortable: true },
        { header: "Nom", key: "nom_etage", sortable: true },
        { header: "Niveau", key: "niveau", sortable: true },
        {
          header: "Description",
          key: "description",
          render: (item) =>
            `<div class="text-sm line-clamp-2">${item.description}</div>`,
        },
        {
          header: "Statut",
          key: "deleted",
          render: (item) =>
            `<span class="badge badge-${item.deleted ? "warning" : "success"}">
              ${item.deleted ? "Inactif" : "Actif"}
            </span>`,
        },
      ],
      data: this.localEtages,
      actions: {
        displayMode: "direct",
        items: [
          {
            name: "edit",
            icon: "ri-edit-line",
            className: "btn-primary",
            visible: (item) => !item.deleted,
          },
          {
            name: "toggleStatus",
            icon: (item) =>
              item.deleted ? "ri-refresh-line" : "ri-delete-bin-line",
            className: (item) => (item.deleted ? "btn-success" : "btn-error"),
            action: (item) => (item.deleted ? "restore" : "delete"),
          },
        ],
      },
      onAction: (action, id, actionType) =>
        this.handleEtageAction(action, id, actionType),
    });

    container.appendChild(table.render());
    this.container.appendChild(container);
    setTimeout(() => {
      table.update(this.localEtages, 1);
    }, 100);
  }

  initFloatingButton() {
    this.fab = new FloatingActionButton({
      icon: "ri-add-line",
      color: "primary",
      position: "bottom-right",
      size: "lg",
      onClick: () => this.formModal.open(),
    });
  }

  async handleEtageAction(action, id, actionType) {
    const etage = this.findEtageById(id);
    if (!etage) return;
    try {
      switch (action) {
        case "edit":
          new EtageEditModal(this.app, etage).open();
          break;
        case "toggleStatus":
          await this.handleStatusToggle(id, actionType);
          break;
      }
    } catch (error) {
      this.app.services.notifications.show(
        `Erreur lors de l'action ${error.message}`,
        "error"
      );
    }
  }

  findEtageById(id) {
    return this.localEtages.find((e) => e.id == id);
  }

  async handleStatusToggle(id, actionType) {
    const isDeleteAction = actionType === "delete";
    const confirmed = await this.showConfirmation(
      isDeleteAction
        ? "Voulez-vous vraiment désactiver cet étage ?"
        : "Voulez-vous vraiment restaurer cet étage ?"
    );
    if (!confirmed) return;

    await (isDeleteAction
      ? this.controller.deleteEtage(id)
      : this.controller.restoreEtage(id));

    await this.refreshView();
  }

  async refreshView() {
    this.localEtages = await this.controller.loadEtages(true);
    this.renderTableView();
  }

  async showConfirmation(message) {
    return new Promise((resolve) => {
      Modal.confirm({
        title: "Confirmation",
        content: message,
        confirmText: "Confirmer",
        cancelText: "Annuler",
        onConfirm: () => resolve(true),
        onCancel: () => resolve(false),
      });
    });
  }
}
