import registry from "./master-source-registry.json";
export interface MasterSourceRecord {
  id:string; name:string; kind:string; appId:string|null; repository:string|null;
  repositoryMappingVerified:boolean; status:string; knownRole:string; preserveOriginal:boolean;
}
export const MASTER_SOURCE_REGISTRY=registry as MasterSourceRecord[];
