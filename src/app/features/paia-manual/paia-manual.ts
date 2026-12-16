import { Component } from '@angular/core';
import { Icon } from '../../shared/icon/icon';

@Component({
  selector: 'app-paia-manual',
  standalone: true,
  imports: [Icon],
  templateUrl: './paia-manual.html',
  styleUrls: ['./paia-manual.scss']
})
export class PaiaManualComponent {
  /** Path of the official PAIA Manual PDF. Empty until Palmsure supplies the file, so the download card stays hidden (no broken link). */
  readonly paiaPdf = '';
}
