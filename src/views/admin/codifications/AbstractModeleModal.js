import { Modal } from "../../../components/modal/Modal.js";
import { validators } from "../../../utils/Validator.js";

const ALL_PARTS = ["Bloc", "Etage", "Chambre"]; // libellés fixes

export class AbstractModeleModal {
  constructor(app, config = {}) {
    this.app = app;
    this.controller = app.getController("modeles");
    this.service = app.getService("modeles");
    this.config = config; // { title, modele? }

    this.init();
  }

  async open() {
    // reset visuel & données
    this.form.reset?.();
    Object.keys(this.fields || {}).forEach((f) => this.clearError(f));
    await this.initForm();
    this.syncPartsFromUI();
    this.updatePreview();
    this.modal.open();
  }

  init() {
    this.createForm();
    this.setupModal();
    this.setupValidation();
    this.setupEvents();
    this.initForm();
  }

  createForm() {
    this.form = document.createElement("form");
    this.form.className = "space-y-4";
    this.form.noValidate = true;
    this.form.innerHTML = this.getFormTemplate();

    this.previewEls = this.form.querySelectorAll("[data-preview]");
  }

  getFormTemplate() {
    return `
      <div class="w-full space-y-4">
        <div class="grid grid-cols-1 gap-4">
          <div class="form-control">
            <label class="label"><span class="label-text">Nom du modèle <span class="text-error">*</span></span></label>
            <input type="text" name="nom_modele" class="input input-bordered input-primary" required minlength="2" maxlength="100" />
            <div data-error="nom_modele" class="text-error text-sm mt-1 hidden"></div>
          </div>

          <div class="form-control">
            <label class="label"><span class="label-text">Description</span></label>
            <textarea name="description" class="textarea textarea-bordered textarea-primary h-24" maxlength="400"></textarea>
            <div data-error="description" class="text-error text-sm mt-1 hidden"></div>
          </div>

          <div class="alert alert-info">Sélectionnez et ordonnez les parties du code. Faites glisser pour réordonner.</div>

          <div class="form-control">
            <div class="flex gap-3 flex-wrap" id="parts-container"></div>
          </div>

          <div class="form-control max-w-xs">
            <label class="label"><span class="label-text">Séparateur <span class="text-error">*</span></span></label>
            <input type="text" name="separator" class="input input-bordered input-primary" value="-" maxlength="3" />
            <div data-error="separator" class="text-error text-sm mt-1 hidden"></div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="form-control">
              <label class="label"><span class="label-text">Préfixe bloc</span></label>
              <input type="text" name="prefix_bloc" class="input input-bordered input-primary" maxlength="10" />
            </div>
            <div class="form-control">
              <label class="label"><span class="label-text">Préfixe étage</span></label>
              <input type="text" name="prefix_etage" class="input input-bordered input-primary" maxlength="10" />
            </div>
            <div class="form-control">
              <label class="label"><span class="label-text">Préfixe chambre</span></label>
              <input type="text" name="prefix_chambre" class="input input-bordered input-primary" maxlength="10" />
            </div>
          </div>

          <div class="form-control">
            <label class="label cursor-pointer justify-start gap-3">
              <input type="checkbox" name="actif" class="toggle toggle-primary" />
              <span class="label-text">Activer ce modèle dès maintenant</span>
            </label>
          </div>

          <div>
            <div class="text-xs text-gray-500">Aperçu structure</div>
            <div class="font-mono text-lg" data-preview="structure">—</div>
          </div>
          <div>
            <div class="text-xs text-gray-500">Aperçu préfixes</div>
            <div class="font-mono text-lg" data-preview="prefixes">—</div>
          </div>
        </div>
      </div>
    `;
  }

  setupModal() {
    this.modal = new Modal({
      title: this.config.title || "Modèle de codification",
      content: this.form,
      size: "xl",
      footerButtons: [
        {
          text: "Annuler",
          className: "btn-ghost",
          action: "cancel",
          onClick: () => this.close(),
        },
        {
          text: this.getSubmitButtonText(),
          className: "btn-primary",
          action: "submit",
          onClick: (e) => this.handleSubmit(e),
          closeOnClick: false,
        },
      ],
    });
  }

  getSubmitButtonText() {
    return "Valider";
  }

  setupValidation() {
    this.fields = {
      nom_modele: {
        value: "",
        error: "",
        validator: async (v) => {
          if (!validators.required(v)) return "Le nom est requis";
          if (!validators.minLength(v, 2))
            return "Le nom doit contenir au moins 2 caractères";
          const current = this.config?.modele?.nom_modele || null;
          if (current && current.toLowerCase() === String(v).toLowerCase())
            return true;
          return await validators.isUnique(
            v,
            this.service.nameExists.bind(this.service),
            "nom_modele"
          );
        },
      },
      description: { value: "", error: "", validator: () => true },
      separator: {
        value: "-",
        error: "",
        validator: (v) => {
          if (!validators.required(v)) return "Le séparateur est requis";
          if (String(v).length > 3) return "Max 3 caractères";
          return true;
        },
      },
      structure_parts: {
        value: [],
        error: "",
        validator: (arr) =>
          arr?.length ? true : "Sélectionnez au moins une partie",
      },
      prefix_bloc: { value: "", error: "", validator: () => true },
      prefix_etage: { value: "", error: "", validator: () => true },
      prefix_chambre: { value: "", error: "", validator: () => true },
      actif: { value: false, error: "", validator: () => true },
    };
  }

  setupEvents() {
    // submit listener
    this.form.addEventListener("submit", (e) => this.handleSubmit(e));

    // parts chips (checkbox + DnD)
    const partsContainer = this.form.querySelector("#parts-container");
    ALL_PARTS.forEach((label) => {
      const chip = document.createElement("div");
      chip.className =
        "cursor-move select-none px-3 py-1 rounded border bg-base-200 flex items-center gap-2";
      chip.draggable = true;
      chip.dataset.part = label;
      chip.innerHTML = `
        <input type="checkbox" class="checkbox checkbox-sm" data-part-check="${label}">
        <span>{${label}}</span>
      `;
      partsContainer.appendChild(chip);

      // drag events
      chip.addEventListener("dragstart", (ev) => {
        ev.dataTransfer.setData("text/plain", label);
        chip.classList.add("opacity-50");
      });
      chip.addEventListener("dragend", () =>
        chip.classList.remove("opacity-50")
      );
      chip.addEventListener("dragover", (ev) => ev.preventDefault());
      chip.addEventListener("drop", (ev) => {
        ev.preventDefault();
        const draggedLabel = ev.dataTransfer.getData("text/plain");
        if (!draggedLabel || draggedLabel === label) return;
        const draggedEl = partsContainer.querySelector(
          `[data-part="${draggedLabel}"]`
        );
        partsContainer.insertBefore(draggedEl, chip);
        this.syncPartsFromUI();
      });

      // checkbox change
      chip
        .querySelector('input[type="checkbox"]')
        .addEventListener("change", () => this.syncPartsFromUI());
    });

    // live preview updates
    this.form
      .querySelector('[name="separator"]')
      ?.addEventListener("input", () => {
        this.fields.separator.value = this.form.separator.value;
        this.updatePreview();
      });
    ["prefix_bloc", "prefix_etage", "prefix_chambre"].forEach((n) => {
      const el = this.form.querySelector(`[name="${n}"]`);
      el?.addEventListener("input", () => {
        this.fields[n].value = el.value;
        this.updatePreview();
      });
    });
  }

  resetForm() {
    this.form.reset?.();
    Object.keys(this.fields || {}).forEach((f) => this.clearError(f));
    // reset checkboxes
    this.form
      .querySelectorAll("[data-part-check]")
      .forEach((cb) => (cb.checked = true));
    this.syncPartsFromUI();
    this.updatePreview();
  }

  syncPartsFromUI() {
    const partsContainer = this.form.querySelector("#parts-container");
    const chips = Array.from(partsContainer.querySelectorAll("[data-part]"));
    const selectedOrdered = chips
      .filter((chip) => chip.querySelector("input").checked)
      .map((chip) => chip.dataset.part);

    this.fields.structure_parts.value = selectedOrdered;
    this.updatePreview();

    // afficher erreur visuelle si vide
    this.displayError("structure_parts");
  }

  updatePreview() {
    const data = this.collectFormData({ skipValidation: true });
    const sample = this.controller.buildPreview
      ? this.controller.buildPreview(data)
      : null;

    this.previewEls?.forEach((el) => {
      el.textContent = sample || "—";
    });

    // aussi afficher préfix-preview simple
    const prefixPreview = `${data.prefix_bloc || ""}${data.prefix_etage || ""}${
      data.prefix_chambre || ""
    }`;
    const elPrefix = this.form.querySelector('[data-preview="prefixes"]');
    if (elPrefix) elPrefix.textContent = prefixPreview || "—";
  }

  collectFormData({ skipValidation = false } = {}) {
    const fd = new FormData(this.form);
    return {
      nom_modele: fd.get("nom_modele"),
      description: fd.get("description")?.trim() || "",
      structure_parts: this.fields.structure_parts.value,
      separator: fd.get("separator") || "-",
      prefix_bloc: fd.get("prefix_bloc")?.trim() || "",
      prefix_etage: fd.get("prefix_etage")?.trim() || "",
      prefix_chambre: fd.get("prefix_chambre")?.trim() || "",
      actif: this.form.querySelector('[name="actif"]')?.checked === true,
    };
  }

  async validateForm() {
    let isValid = true;
    // on valide tous les fields définis
    for (const name of Object.keys(this.fields)) {
      await this.validateField(name);
      if (this.fields[name].error) isValid = false;
    }
    return isValid;
  }

  async validateField(name) {
    if (!this.fields[name]) return;
    const input = this.form.querySelector(`[name="${name}"]`);
    let value;
    if (name === "structure_parts") value = this.fields.structure_parts.value;
    else if (name === "actif")
      value = this.form.querySelector('[name="actif"]')?.checked ?? false;
    else value = input?.value?.trim?.() ?? input?.value ?? "";

    this.fields[name].value = value;
    const result = await this.fields[name].validator(value);
    this.fields[name].error = result === true ? "" : result;
    this.displayError(name);
  }

  displayError(name, customError = null) {
    const errorText = customError ?? this.fields[name]?.error ?? "";
    const errorEl = this.form.querySelector(`[data-error="${name}"]`);
    const input = this.form.querySelector(`[name="${name}"]`);

    if (errorEl) {
      errorEl.textContent = errorText || "";
      errorEl.classList.toggle("hidden", !errorText);
      if (errorText)
        errorEl.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    if (input) {
      input.classList.toggle("input-error", !!errorText);
      if (errorText) input.focus();
    }
  }

  clearError(name) {
    this.displayError(name, "");
  }

  async initForm() {
    if (!this.config?.modele) {
      // set default: all parts selected
      this.form
        .querySelectorAll("[data-part-check]")
        .forEach((cb) => (cb.checked = true));
      this.syncPartsFromUI();
      return;
    }
    const m = this.config.modele;

    this.form.querySelector('[name="nom_modele"]').value = m.nom_modele ?? "";
    this.form.querySelector('[name="description"]').value = m.description ?? "";
    this.form.querySelector('[name="separator"]').value = m.separator ?? "-";

    ["prefix_bloc", "prefix_etage", "prefix_chambre"].forEach((n) => {
      const el = this.form.querySelector(`[name="${n}"]`);
      if (el) el.value = m[n] ?? "";
      if (this.fields[n]) this.fields[n].value = m[n] ?? "";
    });

    const actifEl = this.form.querySelector('[name="actif"]');
    if (actifEl) actifEl.checked = !!m.actif;

    // structure: select and reorder
    const setSelected = new Set(m.structure_parts || ALL_PARTS);
    this.form.querySelectorAll("[data-part-check]").forEach((cb) => {
      cb.checked = setSelected.has(cb.getAttribute("data-part-check"));
    });

    if (m.structure_parts?.length) {
      const partsContainer = this.form.querySelector("#parts-container");
      m.structure_parts.forEach((label) => {
        const chip = partsContainer.querySelector(`[data-part="${label}"]`);
        if (chip) partsContainer.appendChild(chip);
      });
    }
    this.syncPartsFromUI();
  }

  async handleSubmit(e) {
    if (e && typeof e.preventDefault === "function") e.preventDefault();
    if (!(await this.validateForm())) {
      this.app.services.notifications.show(
        "Veuillez corriger les erreurs dans le formulaire",
        "warning"
      );
      return;
    }

    this.modal.setButtonLoading?.("submit", true);
    try {
      const data = this.collectFormData();
      await this.processFormData(data);
      this.close();
    } catch (err) {
      console.error("Erreur formulaire Modèle:", err);
      this.app.services.notifications.show(
        err?.message || "Erreur lors de la soumission",
        "error"
      );
    } finally {
      this.modal.setButtonLoading?.("submit", false);
    }
  }

  close() {
    this.modal.close();
  }

  /* à implémenter par la sous-classe */
  async processFormData(_data) {
    throw new Error("Method 'processFormData' must be implemented");
  }
}

/* Exemple de sous-classe (comme tu avais) */
export class ModeleFormModal extends AbstractModeleModal {
  constructor(app) {
    super(app, { title: "Créer un modèle de codification" });
  }
  getSubmitButtonText() {
    return "Enregistrer";
  }
  async processFormData(formData) {
    await this.controller.createModele(formData);
    this.app.eventBus.publish("modeles:updated");
  }
}
