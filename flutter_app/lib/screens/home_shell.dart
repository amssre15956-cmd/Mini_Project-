import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/solar_provider.dart';

class HomeShell extends StatefulWidget {
  const HomeShell({super.key});

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  int _currentIndex = 0;

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<SolarProvider>();
    final titles = ['Solar Saathi', 'Solar Calculator', 'PM Surya Ghar', 'Vendors', 'Learn Solar'];

    return Scaffold(
      appBar: AppBar(
        title: Text(titles[_currentIndex]),
        actions: [
          IconButton(
            tooltip: 'Profile & Settings',
            icon: const Icon(Icons.person_outline),
            onPressed: () {
              showModalBottomSheet(
                context: context,
                builder: (_) => Padding(
                  padding: const EdgeInsets.all(20),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      ListTile(
                        leading: const Icon(Icons.dark_mode_outlined),
                        title: const Text('Dark Mode'),
                        trailing: Switch(
                          value: provider.darkMode,
                          onChanged: provider.setThemeMode,
                        ),
                      ),
                      ListTile(
                        leading: const Icon(Icons.language),
                        title: const Text('Language (English / Hindi)'),
                        trailing: SegmentedButton<String>(
                          segments: const [
                            ButtonSegment(value: 'en', label: Text('EN')),
                            ButtonSegment(value: 'hi', label: Text('HI')),
                          ],
                          selected: {provider.language},
                          onSelectionChanged: (v) => provider.setLanguage(v.first),
                        ),
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ],
      ),
      body: IndexedStack(
        index: _currentIndex,
        children: [
          _buildPlaceholderTab('Home Dashboard', 'Recommended system summary & savings'),
          _buildCalculatorTab(provider),
          _buildPlaceholderTab('PM Surya Ghar Subsidy', '₹30,000/kW up to 2 kW · Max ₹78,000'),
          _buildVendorsTab(provider),
          _buildPlaceholderTab('Learn Rooftop Solar', 'On-grid, Off-grid, Hybrid & Net Metering'),
        ],
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _currentIndex,
        onDestinationSelected: (idx) => setState(() => _currentIndex = idx),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.home_outlined), label: 'Home'),
          NavigationDestination(icon: Icon(Icons.calculate_outlined), label: 'Calculator'),
          NavigationDestination(icon: Icon(Icons.account_balance_outlined), label: 'Subsidy'),
          NavigationDestination(icon: Icon(Icons.store_outlined), label: 'Vendors'),
          NavigationDestination(icon: Icon(Icons.menu_book_outlined), label: 'Learn'),
        ],
      ),
    );
  }

  Widget _buildCalculatorTab(SolarProvider provider) {
    final est = provider.computeOfflineEstimate(
      monthlyBill: 3060,
      areaSqFt: 400,
      roofType: 'RCC',
      state: 'Maharashtra',
      city: 'Pune',
      tariff: 8.5,
    );
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Recommended: ${est.recommendedKw} kW',
                    style: Theme.of(context).textTheme.headlineSmall),
                const SizedBox(height: 8),
                Text('Panels (555W): ${est.panelCount} · Area: ${est.requiredAreaSqFt} sq ft'),
                Text('Subsidy: ₹${est.subsidyAmount.toStringAsFixed(0)}'),
                Text('Net Cost: ₹${est.netCost.toStringAsFixed(0)} · Payback: ${est.paybackYears} yrs'),
              ],
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildVendorsTab(SolarProvider provider) {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: provider.vendors.length,
      itemBuilder: (context, idx) {
        final v = provider.vendors[idx];
        return Card(
          child: ListTile(
            title: Text(v['name'] ?? ''),
            subtitle: Text('${v['city']} · From ₹${v['startingCostPerKw']}/kW'),
            trailing: Text('★ ${v['rating']}'),
          ),
        );
      },
    );
  }

  Widget _buildPlaceholderTab(String title, String subtitle) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(title, style: Theme.of(context).textTheme.headlineSmall),
            const SizedBox(height: 8),
            Text(subtitle, textAlign: TextAlign.center),
          ],
        ),
      ),
    );
  }
}
