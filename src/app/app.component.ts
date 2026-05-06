import {AfterViewInit, Component, computed, ElementRef, inject, OnDestroy, signal, ViewChild} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {AvaliacaoService, IntervalosResponse} from './avaliacao.service';
import {Chart, ChartData, ChartOptions, registerables} from 'chart.js';

Chart.register(...registerables);

type AppState = 'idle' | 'sending' | 'success' | 'error';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements AfterViewInit, OnDestroy {
  @ViewChild('chartCanvas') chartCanvasRef!: ElementRef<HTMLCanvasElement>;

  private svc = inject(AvaliacaoService);
  private chart: Chart | null = null;

  // Form state
  descricao = '';
  nota = signal<number | null>(null);
  notas = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  // App state
  state = signal<AppState>('idle');
  errorMsg = signal('');
  intervalos = signal<IntervalosResponse['intervalos'] | null>(null);

  notaColor = computed(() => {
    const n = this.nota();
    if (n === null) return '';
    if (n <= 3) return 'danger';
    if (n <= 6) return 'warn';
    return 'good';
  });

  selectNota(n: number) {
    this.nota.set(n);
  }

  get canSubmit(): boolean {
    return (
      this.descricao.trim().length > 0 &&
      this.nota() !== null &&
      this.state() === 'idle'
    );
  }

  submit() {
    if (!this.canSubmit) return;

    this.state.set('sending');
    this.errorMsg.set('');

    const payload = {
      descricao: this.descricao.trim(),
      nota: this.nota()!
    };

    this.svc.enviar(payload).subscribe({
      next: (res) => {
        if (res.success) {
          this.loadIntervalos();
        } else {
          this.state.set('error');
          this.errorMsg.set('O servidor retornou sucesso: false.');
        }
      },
      error: (err) => {
        this.state.set('error');
        this.errorMsg.set(`Erro ao enviar avaliação: ${err.message}`);
      }
    });
  }

  private loadIntervalos() {
    this.svc.buscarIntervalos().subscribe({
      next: (res) => {
        this.intervalos.set(res.intervalos);
        this.state.set('success');
        setTimeout(() => this.renderChart(res.intervalos), 50);
      },
      error: (err) => {
        this.state.set('error');
        this.errorMsg.set(`Avaliação salva, mas erro ao carregar gráfico: ${err.message}`);
      }
    });
  }

  ngAfterViewInit() {}

  private renderChart(data: IntervalosResponse['intervalos']) {
    const canvas = this.chartCanvasRef?.nativeElement;
    if (!canvas) return;

    if (this.chart) {
      this.chart.destroy();
      this.chart = null;
    }

    const total = (data['0_3'] ?? 0) + (data['4_6'] ?? 0) + (data['7_10'] ?? 0);

    const chartData: ChartData<'bar'> = {
      labels: ['Ruim (0–3)', 'Regular (4–6)', 'Bom (7–10)'],
      datasets: [{
        label: 'Avaliações',
        data: [data['0_3'], data['4_6'], data['7_10']],
        backgroundColor: [
          'rgba(239, 68, 68, 0.75)',
          'rgba(234, 179, 8, 0.75)',
          'rgba(34, 197, 94, 0.75)'
        ],
        borderColor: [
          'rgb(239, 68, 68)',
          'rgb(234, 179, 8)',
          'rgb(34, 197, 94)'
        ],
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
      }]
    };

    const options: ChartOptions<'bar'> = {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 800, easing: 'easeOutQuart' },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#1e2128',
          borderColor: '#2a2d34',
          borderWidth: 1,
          titleColor: '#e8e9ec',
          bodyColor: '#9ca3af',
          padding: 12,
          callbacks: {
            label: (ctx) => {
              const val = ctx.parsed.y;
              const pct = val !== null && total > 0 ? ((val / total) * 100).toFixed(1) : '0.0';
              return ` ${val} avaliações (${pct}%)`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(42,45,52,0.6)' },
          ticks: { color: '#9ca3af', font: { family: "'DM Sans', sans-serif", size: 13 } },
          border: { color: '#2a2d34' }
        },
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(42,45,52,0.6)' },
          ticks: {
            color: '#9ca3af',
            font: { family: "'DM Sans', sans-serif", size: 12 },
            stepSize: 1,
          },
          border: { color: '#2a2d34' }
        }
      }
    };

    this.chart = new Chart(canvas, { type: 'bar', data: chartData, options });
  }

  resetForm() {
    this.descricao = '';
    this.nota.set(null);
    this.state.set('idle');
    this.errorMsg.set('');
    if (this.chart) {
      this.chart.destroy();
      this.chart = null;
    }
  }

  ngOnDestroy() {
    this.chart?.destroy();
  }
}
