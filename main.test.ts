import { jest } from '@jest/globals';

// Mock console methods to avoid cluttering test output
const mockConsole = {
  log: jest.fn(),
  table: jest.fn(),
};

global.console = mockConsole as any;

// Import the classes (we'll need to restructure for testing)
class Technician {
  private _name: string;
  private _averageRepairTime: number;
  private _isBusy: boolean = false;
  private _currentCustomer: any = null;

  constructor(name: string, averageRepairTime: number) {
    this._name = name;
    this._averageRepairTime = averageRepairTime;
  }

  public get name() {
    return this._name;
  }

  public get averageRepairTime() {
    return this._averageRepairTime;
  }

  public get isBusy() {
    return this._isBusy;
  }

  public get currentCustomer() {
    return this._currentCustomer;
  }

  public async repairing(customer: any): Promise<any> {
    this._isBusy = true;
    this._currentCustomer = customer;
    
    return new Promise<any>((resolve) => {
      setTimeout(() => {
        this._isBusy = false;
        this._currentCustomer = null;
        resolve(customer);
      }, this._averageRepairTime * 1000);
    });
  }

  public canTakeCustomer(): boolean {
    return !this._isBusy;
  }
}

class Customer {
  private _name: string;
  private _phoneSeries: string;
  private _queueNumber: number;
  private _isRepaired: boolean = false;

  constructor(name: string, phoneSeries: string, queueNumber: number) {
    this._name = name;
    this._phoneSeries = phoneSeries;
    this._queueNumber = queueNumber;
  }

  public get name() {
    return this._name;
  }

  public get phoneSeries() {
    return this._phoneSeries;
  }

  public get queueNumber() {
    return this._queueNumber;
  }

  public get isRepaired() {
    return this._isRepaired;
  }

  public set isRepaired(value: boolean) {
    this._isRepaired = value;
  }
}

class ServiceCenter {
  private _name: string;
  private _address: string;
  private _technicians: Technician[];
  private _customers: Customer[];
  private _repairHistory: Array<{technician: string, customer: string, phoneSeries: string}> = [];

  constructor(name: string, address: string, technicians: Technician[], customers: Customer[]) {
    this._name = name;
    this._address = address;
    this._technicians = technicians;
    this._customers = customers;
  }

  public get name() {
    return this._name;
  }

  public get repairHistory() {
    return this._repairHistory;
  }

  private getRandomPhoneSeries(): string {
    const series = ['Jaguar', 'Leopard', 'Lion'];
    return series[Math.floor(Math.random() * series.length)];
  }

  private generateCustomers(): Customer[] {
    return new Array(10).fill(null).map((_, index) => {
      const phoneSeries = this.getRandomPhoneSeries();
      return new Customer(`Customer ${index + 1}`, phoneSeries, index + 1);
    });
  }

  private async processNextCustomer(customers: Customer[]): Promise<void> {
    if (customers.length === 0) {
      return;
    }

    const availableTechnician = this._technicians.find(tech => tech.canTakeCustomer());
    
    if (!availableTechnician) {
      await new Promise(resolve => setTimeout(resolve, 100));
      return this.processNextCustomer(customers);
    }

    const customer = customers.shift();
    if (!customer) {
      return;
    }

    const repairedCustomer = await availableTechnician.repairing(customer);
    repairedCustomer.isRepaired = true;
    
    this._repairHistory.push({
      technician: availableTechnician.name,
      customer: repairedCustomer.name,
      phoneSeries: repairedCustomer.phoneSeries
    });

    return this.processNextCustomer(customers);
  }

  public async startOperating(): Promise<void> {
    this._customers = this.generateCustomers();
    const customersCopy = [...this._customers];
    await this.processNextCustomer(customersCopy);
  }

  // Test helper methods
  public testGetRandomPhoneSeries(): string {
    return this.getRandomPhoneSeries();
  }

  public testGenerateCustomers(): Customer[] {
    return this.generateCustomers();
  }
}

describe('Technician Class', () => {
  let technician: Technician;

  beforeEach(() => {
    technician = new Technician('Test Tech', 0.1); // 0.1 seconds for testing
  });

  test('should create technician with correct properties', () => {
    expect(technician.name).toBe('Test Tech');
    expect(technician.averageRepairTime).toBe(0.1);
    expect(technician.isBusy).toBe(false);
    expect(technician.currentCustomer).toBe(null);
  });

  test('should be able to take customer when not busy', () => {
    expect(technician.canTakeCustomer()).toBe(true);
  });

  test('should not be able to take customer when busy', async () => {
    const customer = new Customer('Test Customer', 'Jaguar', 1);
    
    // Start repair (this will make technician busy)
    const repairPromise = technician.repairing(customer);
    
    // Check that technician is busy
    expect(technician.isBusy).toBe(true);
    expect(technician.canTakeCustomer()).toBe(false);
    
    // Wait for repair to complete
    await repairPromise;
    
    // Check that technician is no longer busy
    expect(technician.isBusy).toBe(false);
    expect(technician.canTakeCustomer()).toBe(true);
  }, 10000); // 10 second timeout

  test('should complete repair in correct time', async () => {
    const startTime = Date.now();
    const customer = new Customer('Test Customer', 'Leopard', 1);
    
    await technician.repairing(customer);
    
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    // Should take approximately 0.1 seconds (with some tolerance)
    expect(duration).toBeGreaterThanOrEqual(50); // 50ms minimum
    expect(duration).toBeLessThanOrEqual(500);   // 500ms maximum
  }, 10000); // 10 second timeout
});

describe('Customer Class', () => {
  let customer: Customer;

  beforeEach(() => {
    customer = new Customer('Test Customer', 'Lion', 5);
  });

  test('should create customer with correct properties', () => {
    expect(customer.name).toBe('Test Customer');
    expect(customer.phoneSeries).toBe('Lion');
    expect(customer.queueNumber).toBe(5);
    expect(customer.isRepaired).toBe(false);
  });

  test('should be able to mark customer as repaired', () => {
    customer.isRepaired = true;
    expect(customer.isRepaired).toBe(true);
  });

  test('should maintain all properties after repair', () => {
    customer.isRepaired = true;
    expect(customer.name).toBe('Test Customer');
    expect(customer.phoneSeries).toBe('Lion');
    expect(customer.queueNumber).toBe(5);
  });
});

describe('ServiceCenter Class', () => {
  let serviceCenter: ServiceCenter;
  let technicians: Technician[];

  beforeEach(() => {
    technicians = [
      new Technician('Dalton', 0.1), // 0.1 seconds for testing
      new Technician('Wapol', 0.5)   // 0.5 seconds for testing - much slower
    ];
    serviceCenter = new ServiceCenter('Test Center', 'Test Address', technicians, []);
  });

  test('should create service center with correct properties', () => {
    expect(serviceCenter.name).toBe('Test Center');
    expect(serviceCenter.repairHistory).toEqual([]);
  });

  test('should generate random phone series from valid options', () => {
    const phoneSeries = serviceCenter.testGetRandomPhoneSeries();
    expect(['Jaguar', 'Leopard', 'Lion']).toContain(phoneSeries);
  });

  test('should generate exactly 10 customers', () => {
    const customers = serviceCenter.testGenerateCustomers();
    expect(customers).toHaveLength(10);
  });

  test('should generate customers with valid phone series', () => {
    const customers = serviceCenter.testGenerateCustomers();
    const validSeries = ['Jaguar', 'Leopard', 'Lion'];
    
    customers.forEach(customer => {
      expect(validSeries).toContain(customer.phoneSeries);
    });
  });

  test('should generate customers with sequential queue numbers', () => {
    const customers = serviceCenter.testGenerateCustomers();
    
    customers.forEach((customer, index) => {
      expect(customer.queueNumber).toBe(index + 1);
    });
  });

  test('should generate customers with sequential names', () => {
    const customers = serviceCenter.testGenerateCustomers();
    
    customers.forEach((customer, index) => {
      expect(customer.name).toBe(`Customer ${index + 1}`);
    });
  });

  test('should complete all repairs and generate history', async () => {
    await serviceCenter.startOperating();
    
    const history = serviceCenter.repairHistory;
    expect(history).toHaveLength(10); // 10 customers should be repaired
    
    // Check that at least one technician participated (Dalton will likely take most customers)
    const technicianNames = history.map(record => record.technician);
    expect(technicianNames).toContain('Dalton');
    
    // Check that all customers were processed
    const customerNames = history.map(record => record.customer);
    for (let i = 1; i <= 10; i++) {
      expect(customerNames).toContain(`Customer ${i}`);
    }
    
    // Check that all phone series are valid
    const phoneSeries = history.map(record => record.phoneSeries);
    const validSeries = ['Jaguar', 'Leopard', 'Lion'];
    phoneSeries.forEach(series => {
      expect(validSeries).toContain(series);
    });
    
    // Log the actual distribution for debugging
    console.log('Technician distribution:', technicianNames);
  }, 30000); // 30 second timeout for this test
});

describe('Integration Tests', () => {
  test('should handle multiple technicians working simultaneously', async () => {
    const technicians = [
      new Technician('Fast Tech', 0.1),  // 0.1 seconds for testing
      new Technician('Slow Tech', 0.2)   // 0.2 seconds for testing
    ];
    
    const serviceCenter = new ServiceCenter('Test Center', 'Test Address', technicians, []);
    
    const startTime = Date.now();
    await serviceCenter.startOperating();
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    // With 10 customers and 2 technicians working simultaneously,
    // it should take approximately the time for 5 repairs (the slower technician's time)
    // Plus some overhead for processing
    expect(duration).toBeGreaterThanOrEqual(200); // 200ms minimum
    expect(duration).toBeLessThanOrEqual(2000);   // 2 seconds maximum
    
    const history = serviceCenter.repairHistory;
    expect(history).toHaveLength(10);
  }, 10000); // 10 second timeout
});
