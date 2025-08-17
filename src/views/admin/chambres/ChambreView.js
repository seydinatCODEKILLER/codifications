import { FloatingActionButton } from "../../../components/button/FloatingButton.js";
import { Modal } from "../../../components/modal/Modal.js";
import { ModernTable } from "../../../components/table/Table.js";
import { AbstractView } from "../../AbstractView.js";
import { ChambreEditModal } from "./ChambreEditModal.js";
import { ChambreFormModal } from "./ChambreFormModal.js";

export class ChambreView extends AbstractView {
  constructor(app, { params, route } = {}) {
    super(app, { params, route });
    this.controller = app.getController("chambre");
    this.localChambres = [];
    this.formModal = new ChambreFormModal(app);
  }

  async setup() {
    try {
      this.localChambres = await this.controller.loadChambres();
      this.renderHeader();
      this.renderTableView();
      this.initFloatingButton();
    } catch (error) {
      console.error(error);
      this.showError("Erreur de chargement des chambres");
    }
  }

  renderHeader() {
    const header = document.createElement("div");
    header.className = "flex justify-between items-center py-6 px-3";
    header.innerHTML = `
      <div>
        <h2 class="text-xl font-bold">Gestion des chambres</h2>
        <p class="text-sm text-gray-600">
          ${this.localChambres.length} chambres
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
        { header: "Code", key: "code", sortable: true },
        { header: "Numéro", key: "numero", sortable: true },
        { header: "Capacité", key: "capacite", sortable: true },
        {
          header: "Statut",
          key: "statut",
          render: (item) =>
            `<span class="badge badge-${
              item.statut === "occuper" ? "error" : "success"
            }">
              ${item.statut}
            </span>`,
        },
        { header: "Étage", key: "nom_etage" },
      ],
      data: this.localChambres,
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
        this.handleChambreAction(action, id, actionType),
    });

    container.appendChild(table.render());
    this.container.appendChild(container);
    setTimeout(() => {
      table.update(this.localChambres, 1);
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

  async handleChambreAction(action, id, actionType) {
    const chambre = this.findChambreById(id);
    if (!chambre) return;
    try {
      switch (action) {
        case "edit":
          new ChambreEditModal(this.app, chambre).open();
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

  findChambreById(id) {
    return this.localChambres.find((c) => c.id == id);
  }

  async handleStatusToggle(id, actionType) {
    const isDeleteAction = actionType === "delete";
    const confirmed = await this.showConfirmation(
      isDeleteAction
        ? "Voulez-vous vraiment désactiver cette chambre ?"
        : "Voulez-vous vraiment restaurer cette chambre ?"
    );
    if (!confirmed) return;

    await (isDeleteAction
      ? this.controller.deleteChambre(id)
      : this.controller.restoreChambre(id));

    await this.refreshView();
  }

  async refreshView() {
    this.localChambres = await this.controller.loadChambres(true);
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
