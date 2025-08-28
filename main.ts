class Technician {
  private _name: string;
  private _averageRepairTime: number; // 1 minute ~ 1 second
  private _isBusy: boolean = false;
  private _currentCustomer: Customer | null = null;

  constructor(name: string, averageRepairTime: number) {
    this._name = name;
    this._averageRepairTime = averageRepairTime;
  }

  public set name(name: string)  {
    this._name = name;
  }

  public get name() {
    return this._name;
  }

  public set averageRepairTime(averageRepairTime: number) {
    this._averageRepairTime = averageRepairTime;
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

  public async repairing(customer: Customer): Promise<Customer> {
    this._isBusy = true;
    this._currentCustomer = customer;
    
    console.log(`🛠️  ${this._name} starts repairing ${customer.name}'s ${customer.phoneSeries} phone`);
    
    return new Promise<Customer>((resolve) => {
      setTimeout(() => {
        console.log(`✅ ${this._name} finished repairing ${customer.name}'s ${customer.phoneSeries} phone`);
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

  public set name(name: string) {
    this._name = name;
  }

  public get name(){
    return this._name;
  }

  public set phoneSeries(phoneSeries: string) {
    this._phoneSeries = phoneSeries;
  }

  public get phoneSeries(){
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
      // Wait a bit and try again
      await new Promise(resolve => setTimeout(resolve, 100));
      return this.processNextCustomer(customers);
    }

    const customer = customers.shift();
    if (!customer) {
      return;
    }

    console.log(`📞 ${availableTechnician.name} calls ${customer.name} (Queue #${customer.queueNumber})`);
    
    const repairedCustomer = await availableTechnician.repairing(customer);
    repairedCustomer.isRepaired = true;
    
    // Add to repair history
    this._repairHistory.push({
      technician: availableTechnician.name,
      customer: repairedCustomer.name,
      phoneSeries: repairedCustomer.phoneSeries
    });

    // Recursively process next customer
    return this.processNextCustomer(customers);
  }

  public async startOperating(): Promise<void> {
    console.log(`🏪 ${this._name} at ${this._address} is starting operations...`);
    console.log(`⏰ Registration opens at 7:00 AM`);
    console.log(`⏰ Registration closes at 9:00 AM`);
    console.log(`🛠️  Technicians start working at 9:00 AM\n`);
    
    // Generate customers with random phone series
    this._customers = this.generateCustomers();
    
    console.log('📋 Customers in queue:');
    console.table(this._customers.map(c => ({
      'Queue #': c.queueNumber,
      'Name': c.name,
      'Phone Series': c.phoneSeries
    })));
    console.log('\n');
    
    console.log('🚀 Starting repair process...\n');
    
    // Start processing customers recursively
    const customersCopy = [...this._customers];
    await this.processNextCustomer(customersCopy);
    
    console.log('\n🎉 All repairs completed!');
    console.log('\n📊 Daily Repair Summary:');
    console.table(this._repairHistory);
  }
}

// ====================================================================================
// MAIN
// ====================================================================================

// Define Technician
const dalton = new Technician('Dalton', 15); // 10 minutes = 15 seconds
const wapol = new Technician('Wapol', 25); // 20 minutes = 25 seconds
const technicians = [dalton, wapol];

// Define Service Center
const serviceCenter: ServiceCenter = new ServiceCenter('First Service Center', 'Long Ring Long Land Street', technicians, []);

// Begin Operating
console.log(`${serviceCenter.name} start operating today: `);
serviceCenter.startOperating().catch(err => console.log(err));
