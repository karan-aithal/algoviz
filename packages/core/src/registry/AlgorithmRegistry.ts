import { Algorithm } from '../interfaces/Algorithm';

export class AlgorithmRegistry {
  private registry = new Map<string, Algorithm>();

  register(alg: Algorithm) {
    this.registry.set(alg.id, alg);
  }

  get(id: string): Algorithm | undefined {
    return this.registry.get(id);
  }
}
