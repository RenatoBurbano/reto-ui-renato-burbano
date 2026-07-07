export interface User {
  id: number;
  name: string;
  email: string;
}

export interface Item {
  id: number;
  endDate: Date;
  name: string;
  description: string;
  priority: string;
  state: string;
  userIdAssigned?: number;
}
