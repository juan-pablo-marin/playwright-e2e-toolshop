@ui @auth
Feature: Customer login
  As a registered customer
  I want to sign in
  So that I can see my account

  Background:
    Given I am on the login page

  # The live demo puts the account page behind a Cloudflare bot check for
  # data-center traffic, so this scenario runs locally but not in CI.
  # Sign-in is still covered in CI by the API suite (tests/api/auth.spec.ts).
  @smoke @bot-protected
  Scenario: Customer signs in with valid credentials
    When I sign in as the demo customer
    Then I land on "My account"
    And the user menu shows the customer's name

  Scenario: Sign in is rejected with unknown credentials
    When I sign in with an unknown email
    Then I see the login error "Invalid email or password"
