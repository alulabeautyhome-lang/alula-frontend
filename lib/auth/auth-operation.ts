export class AuthOperationGuard {
  private revision = 0
  private logoutInFlight = false

  beginLogin(): number {
    this.revision += 1
    return this.revision
  }

  beginLogout(): number | null {
    if (this.logoutInFlight) return null

    this.logoutInFlight = true
    this.revision += 1
    return this.revision
  }

  isCurrent(operation: number): boolean {
    return operation === this.revision
  }

  finishLogout(operation: number): void {
    if (this.isCurrent(operation) || this.logoutInFlight) {
      this.logoutInFlight = false
    }
  }
}
