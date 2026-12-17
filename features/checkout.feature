@ui @checkout
Feature: Checkout
  As a shopper without an account
  I want to check out as a guest
  So that I can buy tools without registering

  @smoke
  Scenario: Guest checkout paying cash on delivery
    Given my cart already contains 2 units of "Combination Pliers"
    And I am on the checkout page
    Then the cart total is 2 times the price of "Combination Pliers"
    When I continue to checkout as a guest
    And I enter a billing address
    And I pay with "Cash on Delivery"
    Then I see the payment confirmation
    When I confirm the order
    Then I receive an invoice number
