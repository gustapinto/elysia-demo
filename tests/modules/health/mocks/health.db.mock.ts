export class MockHealthDb {
  private mockedPing: boolean

  constructor(mockedPing: boolean) {
    this.mockedPing = mockedPing
  }

  ping(): boolean {
    return this.mockedPing
  }
}
