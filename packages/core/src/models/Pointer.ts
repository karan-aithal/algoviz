// export interface Pointer {
//   id: string;
//   index: number;
//   label?: string;

//   name: string;

// }


export interface Pointer {
  readonly label: string;
  readonly targetId: string;
}