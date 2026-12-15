export class MockHealthDb {
  constructor(private readonly mockedPing: boolean) {}

  async ping(): Promise<boolean> {
    return this.mockedPing
  }
}
