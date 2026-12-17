@ui @catalog
Feature: Product catalog
  As a shopper
  I want to search, sort and filter the tool catalog
  So that I can quickly find the tool I need

  Background:
    Given I am on the catalog page

  @smoke
  Scenario: Search returns only matching products
    When I search for "hammer"
    Then every product shown contains "hammer" in its name
    And the results match the API search for "hammer"

  Scenario: Search with no matches shows a friendly message
    When I search for "unicorn wrench"
    Then I see the message "There are no products found."

  Scenario Outline: Sort products by price
    When I sort the catalog by "<option>"
    Then the product prices are sorted <order>

    Examples:
      | option             | order      |
      | Price (Low - High) | ascending  |
      | Price (High - Low) | descending |

  Scenario: Filter products by category
    When I filter by the "Hammer" category
    Then every product shown belongs to the "hammer" category
