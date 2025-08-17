export class Container {
  constructor() {
    this.registry = new Map();
    this.instances = new Map();
  }

  register(name, definition, dependencies = []) {
    this.registry.set(name, { definition, dependencies });
  }

  get(name) {
    if (this.instances.has(name)) {
      return this.instances.get(name);
    }

    const target = this.registry.get(name);
    if (!target) throw new Error(`Service "${name}" non trouvé`);

    const deps = target.dependencies.map((dep) => this.get(dep));
    const instance = new target.definition(...deps);
    this.instances.set(name, instance);
    return instance;
  }
}
