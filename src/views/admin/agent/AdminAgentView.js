import { FloatingActionButton } from "../../../components/button/FloatingButton.js";
import { AgentCard } from "../../../components/card/AgentCard.js";
import { ModernTable } from "../../../components/table/Table.js";
import { AbstractView } from "../../AbstractView.js";
import { AgentEditModal } from "./AdminAgentEditModal.js";
import { Modal } from "../../../components/modal/Modal.js";
import { AgentFormModal } from "./AdminAgentFormModal.js";

export class AdminAgentView extends AbstractView {
  constructor(app, { params, route } = {}) {
    super(app, { params, route });
    this.controller = app.getController("admin");
    this.currentView = "cards";
    this.localAgents = [];
    this.formModal = new AgentFormModal(app, this.localAgents);
  }

  async setup() {
    try {
      this.localAgents = await this.controller.loadAgents();
      console.log("AdminAgentView > setup:", this.localAgents);

      this.renderHeader();
      this.renderViewToggle();
      this.renderContent();
      this.initFloatingButton();
    } catch (error) {
      this.showError(`Erreur de chargement des agents : ${error.message}`);
    }
  }

  renderHeader() {
    const header = document.createElement("div");
    header.className = "flex justify-between items-center py-6 px-3";
    header.innerHTML = `
      <div>
        <h2 class="text-xl font-bold">Gestion des agents</h2>
        <p class="text-sm text-gray-600">
          ${this.localAgents.length} agents disponibles
        </p>
      </div>
    `;
    this.container.appendChild(header);
  }

  switchView(viewType) {
    if (this.currentView !== viewType) {
      this.currentView = viewType;

      Object.entries(this.viewButtons).forEach(([type, button]) => {
        button.className = this.getToggleButtonClass(type);
      });
      this.renderContent();
    }
  }

  renderViewToggle() {
    this.viewButtons = {};

    const toggleGroup = document.createElement("div");
    toggleGroup.className =
      "view-toggle-group flex rounded-lg mb-6 overflow-hidden px-3";

    ["cards", "table"].forEach((viewType) => {
      const button = document.createElement("button");
      button.className = this.getToggleButtonClass(viewType);
      button.innerHTML =
        viewType === "cards"
          ? '<i class="ri-grid-fill mr-2"></i>Cartes'
          : '<i class="ri-table-fill mr-2"></i>Tableau';

      this.viewButtons[viewType] = button;

      button.addEventListener("click", () => this.switchView(viewType));
      toggleGroup.appendChild(button);
    });

    this.container.appendChild(toggleGroup);
  }

  renderContent() {
    const content =
      this.container.querySelector("#content-container") ||
      document.createElement("div");

    content.id = "content-container";
    content.innerHTML = "";

    if (this.currentView === "cards") {
      this.renderCardsView(content);
    } else {
      this.renderTableView(content);
    }

    if (!this.container.querySelector("#content-container")) {
      this.container.appendChild(content);
    }
  }

  renderCardsView(container) {
    const cards = new AgentCard({
      itemsPerPage: 4,
      data: this.localAgents,
      actions: {
        items: [
          {
            name: "edit",
            label: "Modifier",
            icon: "ri-edit-line",
            visible: (item) => !item.deleted,
          },
          {
            name: "toggleStatus",
            label: this.getStatusButtonLabel,
            icon: this.getStatusButtonIcon,
            className: this.getStatusButtonClass,
            action: (item) => (item.deleted ? "restore" : "delete"),
          },
        ],
      },
      onAction: (action, id, actionType) =>
        this.handleAgentAction(action, id, actionType),
    });

    container.appendChild(cards.render());
  }

  renderTableView(container) {
    const table = new ModernTable({
      itemsPerPage: 2,
      columns: [
        {
          header: "Avatar",
          key: "avatar",
          render: (item) => {
            return `<img src="${item.avatar}" class="w-12 h-12 object-cover rounded-full" />`;
          },
        },
        { header: "Nom", key: "nom", sortable: true },
        { header: "Prénom", key: "prenom", sortable: true },
        { header: "Email", key: "email" },
        {
          header: "Statut",
          key: "deleted",
          render: (item) => {
            return `<span class="badge badge-${
              item.deleted ? "warning" : "success"
            }">${item.deleted ? "Inactif" : "Actif"}</span>`;
          },
        },
      ],
      data: this.localAgents,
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
        this.handleAgentAction(action, id, actionType),
    });

    container.appendChild(table.render());
    table.update(this.localAgents, 1);
  }

  initFloatingButton() {
    this.fab = new FloatingActionButton({
      icon: "ri-add-line",
      color: "primary",
      position: "bottom-right",
      size: "lg",
      onClick: () => {
        this.formModal.open();
      },
    });
  }

  async handleAgentAction(action, id, actionType) {
    const agent = this.findAgentById(id);
    if (!agent) return;
    try {
      switch (action) {
        case "edit":
          await this.handleEditAction(agent);
          break;
        case "toggleStatus":
          await this.handleStatusToggle(id, actionType);
          break;
        default:
          console.warn(`Action non gérée: ${action}`);
      }
    } catch (error) {
      this.handleActionError(error);
    }
  }

  findAgentById(id) {
    return this.localAgents.find((b) => b.id == id);
  }

  async handleEditAction(agent) {
    const modal = new AgentEditModal(this.app, agent);
    modal.open();
  }

  async handleStatusToggle(id, actionType) {
    const isDeleteAction = actionType === "delete";
    const confirmed = await this.showConfirmation(
      isDeleteAction ? "Désactiver ce agent ?" : "Restaurer ce agent ?"
    );

    if (!confirmed) return;

    await (isDeleteAction
      ? this.controller.deleteAgent(id)
      : this.controller.restoreAgent(id));

    await this.refreshView();
  }

  handleActionError(error) {
    console.error("Erreur lors de la gestion de l'action:", error);
    this.app.services.notifications.show(
      error.message || "Une erreur est survenue",
      "error"
    );
  }

  async refreshView() {
    this.localAgents = await this.controller.loadAgents(true);
    this.renderContent();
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

  cleanup() {
    if (this.fab) this.fab.destroy();
    if (this.formModal) this.formModal.close();
  }

  getToggleButtonClass(viewType) {
    return `px-4 py-2 transition duration-150 ${
      this.currentView === viewType
        ? "bg-primary text-white"
        : "bg-white hover:bg-base-200"
    }`;
  }

  getStatusButtonLabel(item) {
    return item.deleted ? "Restaurer" : "Désactiver";
  }

  getStatusButtonIcon(item) {
    return item.deleted ? "ri-refresh-line" : "ri-delete-bin-line";
  }

  getStatusButtonClass(item) {
    return item.deleted ? "btn-success" : "btn-error";
  }
}
