import { FloatingActionButton } from "../../../components/button/FloatingButton.js";
import { Modal } from "../../../components/modal/Modal.js";
import { ModernTable } from "../../../components/table/Table.js";
import { AbstractView } from "../../AbstractView.js";
import { ModeleFormModal } from "./ModeleFormModal.js";
import { ModeleEditModal } from "./ModeleEditModal.js";

export class ModeleView extends AbstractView {
  constructor(app, { params, route } = {}) {
    super(app, { params, route });
    this.controller = app.getController("modeles");
    this.localModeles = [];
    this.formModal = new ModeleFormModal(app);
    this.unsubscribe = null;
  }

  async setup() {
    try {
      this.localModeles = await this.controller.loadModeles();
      this.renderHeader();
      this.renderTableView();
      this.initFloatingButton();

      // refresh when data changes
      this.unsubscribe = this.app.eventBus.subscribe(
        "modeles:updated",
        async () => {
          await this.refreshView();
        }
      );
    } catch (error) {
      console.error(error);
      this.showError("Erreur de chargement des modèles");
    }
  }

  destroy() {
    this.unsubscribe?.();
  }

  renderHeader() {
    const header = document.createElement("div");
    header.className = "flex justify-between items-center py-6 px-3";
    header.innerHTML = `
      <div>
        <h2 class="text-xl font-bold">Modèles de codification</h2>
        <p class="text-sm text-gray-600">${this.localModeles.length} modèle(s)</p>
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
        { header: "Nom du modèle", key: "nom_modele", sortable: true },
        {
          header: "Structure",
          key: "structure_parts",
          render: (item) => this.renderStructure(item),
        },
        {
          header: "Séparateur",
          key: "separator",
          render: (item) =>
            `<code class="px-2 py-1 rounded bg-base-200">${
              item.separator || "-"
            }</code>`,
          sortable: false,
        },
        {
          header: "Préfixes",
          key: "prefixes",
          render: (item) => this.renderPrefixes(item),
        },
        {
          header: "Aperçu",
          key: "preview",
          render: (item) =>
            `<span class="font-mono">${this.controller.buildPreview(
              item
            )}</span>`,
        },
        {
          header: "Actif",
          key: "actif",
          render: (item) =>
            `<span class="badge ${
              item.actif ? "badge-success" : "badge-ghost"
            }">${item.actif ? "Oui" : "Non"}</span>`,
        },
        {
          header: "Statut",
          key: "deleted",
          render: (item) =>
            `<span class="badge badge-${
              item.deleted ? "warning" : "success"
            }">${item.deleted ? "Inactif" : "Actif"}</span>`,
        },
      ],
      data: this.localModeles,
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
            name: "toggleActive",
            icon: (item) => (item.actif ? "ri-toggle-fill" : "ri-toggle-line"),
            className: (item) => (item.actif ? "btn-warning" : "btn-success"),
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
        this.handleAction(action, id, actionType),
    });

    container.appendChild(table.render());
    this.container.appendChild(container);
    setTimeout(() => table.update(this.localModeles, 1), 100);
  }

  renderStructure(item) {
    if (!item?.structure_parts?.length)
      return `<span class="text-gray-400">—</span>`;
    return `<div class="flex flex-wrap gap-1">${item.structure_parts
      .map((p) => `<span class="badge badge-outline">{${p}}</span>`) // p in ['Bloc','Etage','Chambre']
      .join(
        `<span class="opacity-50"> ${item.separator || "-"} </span>`
      )}</div>`;
  }

  renderPrefixes(item) {
    const parts = [
      item.prefix_bloc
        ? `<span class="badge">B: ${item.prefix_bloc}</span>`
        : "",
      item.prefix_etage
        ? `<span class="badge">E: ${item.prefix_etage}</span>`
        : "",
      item.prefix_chambre
        ? `<span class="badge">CH: ${item.prefix_chambre}</span>`
        : "",
    ].filter(Boolean);
    return parts.length
      ? `<div class="flex gap-1 flex-wrap">${parts.join("")}</div>`
      : `<span class="text-gray-400">—</span>`;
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

  async handleAction(action, id, actionType) {
    const item = this.findById(id);
    if (!item) return;
    try {
      switch (action) {
        case "edit":
          new ModeleEditModal(this.app, item).open();
          break;
        case "toggleActive": {
          await this.controller.setActif(id, !item.actif);
          await this.refreshView();
          break;
        }
        case "toggleStatus":
          await this.handleStatusToggle(id, actionType);
          break;
      }
    } catch (error) {
      this.app.services.notifications.show(
        `Erreur lors de l'action: ${error?.message || "inconnue"}`,
        "error"
      );
    }
  }

  findById(id) {
    return this.localModeles.find((e) => e.id == id);
  }

  async handleStatusToggle(id, actionType) {
    const isDeleteAction = actionType === "delete";
    const confirmed = await this.showConfirmation(
      isDeleteAction
        ? "Voulez-vous vraiment désactiver ce modèle ?"
        : "Voulez-vous vraiment restaurer ce modèle ?"
    );
    if (!confirmed) return;

    await (isDeleteAction
      ? this.controller.deleteModele(id)
      : this.controller.restoreModele(id));

    await this.refreshView();
  }

  async refreshView() {
    this.localModeles = await this.controller.loadModeles(true);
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
