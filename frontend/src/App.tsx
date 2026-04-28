// React Frontend for Freezer Tracker
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Form, Button, Table } from 'react-bootstrap';

interface Freezer {
  FreezerID: number;
  FreezerName: string;
}

interface Item {
  ItemID: number;
  ItemName: string;
  Quantity: number;
  Unit: string;
}

const App: React.FC = () => {
  const [freezers, setFreezers] = useState<Freezer[]>([]);
  const [selectedFreezer, setSelectedFreezer] = useState<number | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [newItemName, setNewItemName] = useState('');
  const [newItemQuantity, setNewItemQuantity] = useState(1);
  const [newItemUnit, setNewItemUnit] = useState('');

  useEffect(() => {
    // Fetch freezers on load
    fetch('/api/freezers')
      .then((response) => response.json())
      .then((data) => setFreezers(data));
  }, []);

  useEffect(() => {
    if (selectedFreezer !== null) {
      // Fetch items for the selected freezer
      fetch(`/api/freezer/${selectedFreezer}/items`)
        .then((response) => response.json())
        .then((data) => setItems(data));
    }
  }, [selectedFreezer]);

  const handleAddItem = async () => {
    if (!selectedFreezer) return;
    await fetch('/api/item', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        itemName: newItemName,
        freezerId: selectedFreezer,
        quantity: newItemQuantity,
        unit: newItemUnit,
      }),
    });
    setNewItemName('');
    setNewItemQuantity(1);
    setNewItemUnit('');
    fetch(`/api/freezer/${selectedFreezer}/items`)
      .then((response) => response.json())
      .then((data) => setItems(data));
  };

  const handleDeleteItem = async (itemId: number) => {
    await fetch(`/api/item/${itemId}`, { method: 'DELETE' });
    if (selectedFreezer) {
      fetch(`/api/freezer/${selectedFreezer}/items`)
        .then((response) => response.json())
        .then((data) => setItems(data));
    }
  };

  const handleUpdateQuantity = async (itemId: number, quantity: number) => {
    await fetch(`/api/item/${itemId}/quantity`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity }),
    });
    if (selectedFreezer) {
      fetch(`/api/freezer/${selectedFreezer}/items`)
        .then((response) => response.json())
        .then((data) => setItems(data));
    }
  };

  return (
    <Container className="mt-4">
      <Row>
        <Col>
          <h1>Freezer Tracker</h1>
          <Form.Group controlId="freezerSelect">
            <Form.Label>Select Freezer</Form.Label>
            <Form.Control
              as="select"
              onChange={(e) => setSelectedFreezer(Number(e.target.value))}
            >
              <option value="">-- Select Freezer --</option>
              {freezers.map((freezer) => (
                <option key={freezer.FreezerID} value={freezer.FreezerID}>
                  {freezer.FreezerName}
                </option>
              ))}
            </Form.Control>
          </Form.Group>
        </Col>
      </Row>

      {selectedFreezer && (
        <>
          <Row className="mt-4">
            <Col>
              <h2>Items in Freezer</h2>
              <Table striped bordered hover>
                <thead>
                  <tr>
                    <th>Item Name</th>
                    <th>Quantity</th>
                    <th>Unit</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.ItemID}>
                      <td>{item.ItemName}</td>
                      <td>
                        <Form.Control
                          type="number"
                          value={item.Quantity}
                          onChange={(e) =>
                            handleUpdateQuantity(item.ItemID, Number(e.target.value))
                          }
                        />
                      </td>
                      <td>{item.Unit}</td>
                      <td>
                        <Button
                          variant="danger"
                          onClick={() => handleDeleteItem(item.ItemID)}
                        >
                          ×
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Col>
          </Row>

          <Row className="mt-4">
            <Col>
              <h2>Add New Item</h2>
              <Form>
                <Form.Group controlId="newItemName">
                  <Form.Label>Item Name</Form.Label>
                  <Form.Control
                    type="text"
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                  />
                </Form.Group>

                <Form.Group controlId="newItemQuantity">
                  <Form.Label>Quantity</Form.Label>
                  <Form.Control
                    type="number"
                    value={newItemQuantity}
                    onChange={(e) => setNewItemQuantity(Number(e.target.value))}
                  />
                </Form.Group>

                <Form.Group controlId="newItemUnit">
                  <Form.Label>Unit</Form.Label>
                  <Form.Control
                    type="text"
                    value={newItemUnit}
                    onChange={(e) => setNewItemUnit(e.target.value)}
                  />
                </Form.Group>

                <Button className="mt-3" onClick={handleAddItem}>
                  Add Item
                </Button>
              </Form>
            </Col>
          </Row>
        </>
      )}
    </Container>
  );
};

export default App;
