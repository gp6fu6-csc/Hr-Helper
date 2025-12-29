
export interface Participant {
  id: string;
  name: string;
}

export interface Group {
  id: string;
  name: string;
  members: string[];
}

export type View = 'setup' | 'lucky-draw' | 'grouping';
